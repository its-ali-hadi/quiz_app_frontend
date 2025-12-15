// routes/admin.js
const express = require('express');
const router = express.Router();
const { runQuery, getRow, getAll } = require('../config/database');
const { verifyToken, requireAdmin } = require('../middleware/auth');

// ✅ إحصائيات عامة
router.get('/stats', verifyToken, requireAdmin, async (req, res) => {
  try {
    const totalQuizzes = await getRow('SELECT COUNT(*) as count FROM quizzes');
    const totalUsers = await getRow('SELECT COUNT(*) as count FROM users');
    const completedQuizzes = await getRow('SELECT COUNT(*) as count FROM results');
    const averageScore = await getRow('SELECT AVG(score) as avg FROM results');

    res.json({
      totalQuizzes: totalQuizzes.count || 0,
      totalUsers: totalUsers.count || 0,
      completedQuizzes: completedQuizzes.count || 0,
      averageScore: averageScore.avg ? Math.round(averageScore.avg) : 0
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ✅ آخر الاختبارات
router.get('/quizzes/recent', verifyToken, requireAdmin, async (req, res) => {
  try {
    const quizzes = await getAll(`
      SELECT 
        q.id,
        q.title,
        q.category,
        q.created_at,
        (SELECT COUNT(*) FROM questions WHERE quiz_id = q.id) as questions_count,
        (SELECT COUNT(*) FROM results WHERE quiz_id = q.id) as total_attempts
      FROM quizzes q
      ORDER BY q.created_at DESC
      LIMIT 5
    `);

    res.json(quizzes);
  } catch (error) {
    console.error('Recent quizzes error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});


// routes/admin.js

// ✅ كل الاختبارات
router.get('/quizzes', verifyToken, requireAdmin, async (req, res) => {
  try {
    const quizzes = await getAll(`
      SELECT 
        q.id,
        q.title,
        q.description,
        q.category,
        q.is_active as status,
        q.created_at,
        (SELECT COUNT(*) FROM questions WHERE quiz_id = q.id) as questions_count,
        (SELECT COUNT(*) FROM results WHERE quiz_id = q.id) as total_attempts
      FROM quizzes q
      ORDER BY q.created_at DESC
    `);

    // ملاحظة: is_active يرجع 1/0، نحوله لنص
    const mapped = quizzes.map(q => ({
      ...q,
      status: q.status === 1 ? 'active' : 'inactive'
    }));

    res.json(mapped);
  } catch (error) {
    console.error('Admin quizzes error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/quizzes/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const quizId = req.params.id
    const quiz = await getRow('SELECT * FROM quizzes WHERE id = ?', [quizId])
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' })

    const questions = await getAll('SELECT * FROM questions WHERE quiz_id = ? ORDER BY question_order', [quizId])
    for (let q of questions) {
      q.options = await getAll('SELECT * FROM options WHERE question_id = ? ORDER BY option_order', [q.id])
    }
    quiz.questions = questions

    res.json(quiz)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
})

router.put('/quizzes/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const quizId = req.params.id
    const { title, description, category, time_limit, is_active, questions } = req.body

    await runQuery(
      'UPDATE quizzes SET title=?, description=?, category=?, time_limit=?, is_active=? WHERE id=?',
      [title, description, category, time_limit, is_active ? 1 : 0, quizId]
    )

    // حذف الأسئلة القديمة وإعادة إدخالها (أبسط حل)
    await runQuery('DELETE FROM options WHERE question_id IN (SELECT id FROM questions WHERE quiz_id=?)', [quizId])
    await runQuery('DELETE FROM questions WHERE quiz_id=?', [quizId])

    for (const [qIndex, q] of questions.entries()) {
      const qRes = await runQuery(
        'INSERT INTO questions (quiz_id, question_text, question_order) VALUES (?, ?, ?)',
        [quizId, q.question_text, qIndex]
      )
      const questionId = qRes.insertId || qRes.result?.insertId || qRes.id
      for (const [optIndex, opt] of q.options.entries()) {
        await runQuery(
          'INSERT INTO options (question_id, option_text, is_correct, option_order) VALUES (?, ?, ?, ?)',
          [questionId, opt.option_text, optIndex === q.correct_option_id ? 1 : 0, optIndex]
        )
      }
    }

    res.json({ success: true, message: 'Quiz updated successfully' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
})

module.exports = router;