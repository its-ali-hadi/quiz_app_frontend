const express = require('express');
const { runQuery, getRow, getAll } = require('../config/database');
const { verifyToken, requireAdmin, optionalAuth } = require('../middleware/auth');
const { validateQuiz, validateQuestion } = require('../middleware/validation');

const router = express.Router();

// Get all quizzes (public, with optional auth for additional info)
router.get('/', optionalAuth, async (req, res) => {
  try {
    // First get all active quizzes
    const quizzes = await getAll(`
      SELECT 
        q.id,
        q.title,
        q.description,
        q.category,
        q.time_limit,
        q.created_at,
        u.name as created_by_name
      FROM quizzes q
      LEFT JOIN users u ON q.created_by = u.id
      WHERE q.is_active = TRUE
      ORDER BY q.created_at DESC
    `);

    // Get additional info for each quiz
    for (let quiz of quizzes) {
      // Get questions count
      const questionsCount = await getRow(
        'SELECT COUNT(*) as count FROM questions WHERE quiz_id = ?',
        [quiz.id]
      );
      quiz.questions_count = questionsCount.count;

      // Get total attempts
      const attemptsCount = await getRow(
        'SELECT COUNT(*) as count FROM results WHERE quiz_id = ?',
        [quiz.id]
      );
      quiz.total_attempts = attemptsCount.count;

      // Get recent takers (fixed query)
      const recentTakers = await getAll(`
        SELECT u.id, u.name, MAX(r.taken_at) as last_taken
        FROM results r
        JOIN users u ON r.user_id = u.id
        WHERE r.quiz_id = ?
        GROUP BY u.id, u.name
        ORDER BY last_taken DESC
        LIMIT 3
      `, [quiz.id]);

      quiz.recent_takers = recentTakers;
    }

    res.json({
      success: true,
      quizzes
    });
  } catch (error) {
    console.error('Get quizzes error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get single quiz with questions and options
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const quizId = req.params.id;

    // Get quiz details
    const quizzes = await getAll(`
      SELECT 
        q.*,
        u.name as created_by_name,
        COUNT(DISTINCT qu.id) as questions_count
      FROM quizzes q
      LEFT JOIN users u ON q.created_by = u.id
      LEFT JOIN questions qu ON q.id = qu.quiz_id
      WHERE q.id = ? AND q.is_active = TRUE
      GROUP BY q.id
    `, [quizId]);

    if (quizzes.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    const quiz = quizzes[0];

    // Get questions with options
    const questions = await getAll(`
      SELECT 
        q.id,
        q.question_text,
        q.image_url,
        q.question_order
      FROM questions q
      WHERE q.quiz_id = ?
      ORDER BY q.question_order, q.id
    `, [quizId]);

    // Get options for each question
    for (let question of questions) {
      const options = await getAll(`
        SELECT 
          o.id,
          o.option_text,
          o.is_correct,
          o.option_order
        FROM options o
        WHERE o.question_id = ?
        ORDER BY o.option_order, o.id
      `, [question.id]);
      
      question.options = options;
    }

    quiz.questions = questions;

    res.json({
      success: true,
      quiz
    });
  } catch (error) {
    console.error('Get quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Create new quiz (admin only)
router.post('/', verifyToken, requireAdmin, validateQuiz, async (req, res) => {
  try {
    const { title, description, category, time_limit, is_active, questions } = req.body;
    const createdBy = req.user.id;

    // 1. إدخال الاختبار
    const result = await runQuery(
      'INSERT INTO quizzes (title, description, category, time_limit, created_by, is_active) VALUES (?, ?, ?, ?, ?, ?)',
      [title, description, category, time_limit, createdBy, is_active ? 1 : 0]
    );

    const insertedId = result.insertId 
                    || (Array.isArray(result) && result[0]?.insertId) 
                    || result.result?.insertId 
                    || result.id;

    if (!insertedId) {
      return res.status(500).json({
        success: false,
        message: 'Quiz inserted but no ID returned'
      });
    }

    // 2. إدخال الأسئلة والخيارات إذا موجودة
    if (Array.isArray(questions)) {
      for (const [qIndex, q] of questions.entries()) {
        const qResult = await runQuery(
          'INSERT INTO questions (quiz_id, question_text, question_order) VALUES (?, ?, ?)',
          [insertedId, q.question_text, qIndex]
        );

        const questionId = qResult.insertId 
                        || (Array.isArray(qResult) && qResult[0]?.insertId) 
                        || qResult.result?.insertId 
                        || qResult.id;

        if (Array.isArray(q.options)) {
          for (const [optIndex, opt] of q.options.entries()) {
            await runQuery(
              'INSERT INTO options (question_id, option_text, is_correct, option_order) VALUES (?, ?, ?, ?)',
              [questionId, opt.option_text, optIndex === q.correct_option_id ? 1 : 0, optIndex]
            );
          }
        }
      }
    }

    // 3. استرجاع الاختبار الجديد
    const quiz = await getRow(
      'SELECT q.*, u.name as created_by_name FROM quizzes q LEFT JOIN users u ON q.created_by = u.id WHERE q.id = ?',
      [insertedId]
    );

    res.status(201).json({
      success: true,
      message: 'Quiz created successfully with questions',
      quiz
    });
  } catch (error) {
    console.error('Create quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Update quiz (admin only)
router.put('/:id', verifyToken, requireAdmin, validateQuiz, async (req, res) => {
  try {
    const quizId = req.params.id;
    const { title, description, category, time_limit, is_active } = req.body;

    // Check if quiz exists
    const existingQuiz = await getRow(
      'SELECT id FROM quizzes WHERE id = ?',
      [quizId]
    );

    if (!existingQuiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    await runQuery(
      'UPDATE quizzes SET title = ?, description = ?, category = ?, time_limit = ?, is_active = ? WHERE id = ?',
      [title, description, category, time_limit, is_active, quizId]
    );

    const quiz = await getRow(
      'SELECT * FROM quizzes WHERE id = ?',
      [quizId]
    );

    res.json({
      success: true,
      message: 'Quiz updated successfully',
      quiz: quiz
    });
  } catch (error) {
    console.error('Update quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Delete all quizzes (admin only)
router.delete('/all', verifyToken, requireAdmin, async (req, res) => {
  try {
    const result = await runQuery('DELETE FROM quizzes');
    
    res.json({
      success: true,
      message: `All quizzes deleted successfully.`,
      deletedCount: result.changes
    });
  } catch (error) {
    console.error('Delete all quizzes error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Delete quiz (admin only)
router.delete('/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const quizId = req.params.id;

    const existingQuiz = await getRow(
      'SELECT id FROM quizzes WHERE id = ?',
      [quizId]
    );

    if (!existingQuiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    await runQuery('DELETE FROM quizzes WHERE id = ?', [quizId]);

    res.json({
      success: true,
      message: 'Quiz deleted successfully'
    });
  } catch (error) {
    console.error('Delete quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Add question to quiz (admin only)
router.post('/:id/questions', verifyToken, requireAdmin, validateQuestion, async (req, res) => {
  try {
    const quizId = req.params.id;
    const { question_text, image_url, options } = req.body;

    const existingQuiz = await getRow(
      'SELECT id FROM quizzes WHERE id = ?',
      [quizId]
    );

    if (!existingQuiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    const hasCorrectOption = options.some(option => option.is_correct);
    if (!hasCorrectOption) {
      return res.status(400).json({
        success: false,
        message: 'At least one option must be marked as correct'
      });
    }

    const questionResult = await runQuery(
      'INSERT INTO questions (quiz_id, question_text, image_url) VALUES (?, ?, ?)',
      [quizId, question_text, image_url]
    );

    const questionId = questionResult.id;

    for (let i = 0; i < options.length; i++) {
      const option = options[i];
      await runQuery(
                'INSERT INTO options (question_id, option_text, is_correct, option_order) VALUES (?, ?, ?, ?)',
        [questionId, option.option_text, option.is_correct, i + 1]
      );
    }

    // Get created question with options
    const question = await getRow(`
      SELECT 
        q.id,
        q.question_text,
        q.image_url,
        q.question_order
      FROM questions q
      WHERE q.id = ?
    `, [questionId]);

    const optionsResult = await getAll(`
      SELECT 
        o.id,
        o.option_text,
        o.is_correct,
        o.option_order
      FROM options o
      WHERE o.question_id = ?
      ORDER BY o.option_order
    `, [questionId]);

    question.options = optionsResult;

    res.status(201).json({
      success: true,
      message: 'Question added successfully',
      question: question
    });
  } catch (error) {
    console.error('Add question error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Submit quiz answers
router.post('/:id/submit', verifyToken, async (req, res) => {
  try {
    const quizId = req.params.id
    const userId = req.user.id
    const { answers, timeSpent } = req.body
    // console.log('timerSpent:', timeSpent)
const safeTimeSpent = (typeof timeSpent === 'number' && !isNaN(timeSpent) && timeSpent >= 0) ? timeSpent : 0
    // Check if quiz exists
    const quiz = await getRow(
      'SELECT id FROM quizzes WHERE id = ? AND is_active = TRUE',
      [quizId]
    )

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      })
    }

    // Get quiz questions with correct answers
    const questions = await getAll(`
      SELECT 
        q.id as question_id,
        o.id as correct_option_id
      FROM questions q
      JOIN options o ON q.id = o.question_id
      WHERE q.quiz_id = ? AND o.is_correct = TRUE
    `, [quizId])

    // Calculate score
    let correctAnswers = 0
    const totalQuestions = questions.length
    const userAnswers = {}

    for (let question of questions) {
      const userAnswer = answers[question.question_id]
      userAnswers[question.question_id] = userAnswer

      if (userAnswer === question.correct_option_id) {
        correctAnswers++
      }
    }

    const score = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0
    const incorrectAnswers = totalQuestions - correctAnswers

    // Save result
    const result = await runQuery(
      'INSERT INTO results (user_id, quiz_id, score, correct_answers, incorrect_answers, total_questions, time_spent, user_answers, taken_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())',
      [userId, quizId, score, correctAnswers, incorrectAnswers, totalQuestions, safeTimeSpent, JSON.stringify(userAnswers)]
    )

    const insertedId = result.insertId || result.id

    res.status(201).json({
      success: true,
      message: 'Quiz submitted successfully',
      result: {
        id: insertedId,
        score,
        correct_answers: correctAnswers,
        incorrect_answers: incorrectAnswers,
        total_questions: totalQuestions,
        time_spent: timeSpent
      }
    })
  } catch (error) {
    console.error('Submit quiz error:', error)
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    })
  }
})

module.exports = router;