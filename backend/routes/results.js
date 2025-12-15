const express = require('express');
const { runQuery, getRow, getAll } = require('../config/database');
const { verifyToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Get user's results
router.get('/', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    // const page = parseInt(req.query.page) || 1;
    // const limit = parseInt(req.query.limit) || 10;
    // const offset = (page - 1) * limit;


    const page = Number.isInteger(parseInt(req.query.page)) ? parseInt(req.query.page) : 1;
    const limit = Number.isInteger(parseInt(req.query.limit)) ? parseInt(req.query.limit) : 10;
    const offset = (page - 1) * limit;
// console.log({ userId, limit, offset });
    // Get total count
    const countResult = await getRow(
      'SELECT COUNT(*) as total FROM results WHERE user_id = ?',
      [userId]
    );
    const total = countResult.total;

    // Get results with quiz details
    // const results = await getAll(`
    //   SELECT 
    //     r.id,
    //     r.score,
    //     r.correct_answers,
    //     r.incorrect_answers,
    //     r.total_questions,
    //     r.time_spent,
    //     r.taken_at,
    //     q.title as quiz_title,
    //     q.category as quiz_category
    //   FROM results r
    //   JOIN quizzes q ON r.quiz_id = q.id
    //   WHERE r.user_id = ?
    //   ORDER BY r.taken_at DESC
    //   LIMIT ? OFFSET ?
    // `, [userId, limit, offset]);

    const results = await getAll(`
        SELECT 
          r.id,
          r.score,
          r.correct_answers,
          r.incorrect_answers,
          r.total_questions,
          r.time_spent,
          r.taken_at,
          q.title as quiz_title,
          q.category as quiz_category
        FROM results r
        JOIN quizzes q ON r.quiz_id = q.id
        WHERE r.user_id = ?
        ORDER BY r.taken_at DESC
        LIMIT ${Number(limit)} OFFSET ${Number(offset)}
      `, [userId]);

    res.json({
      success: true,
      results,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get results error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get single result with detailed analysis
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const resultId = req.params.id;
    const userId = req.user.id;

    const results = await getAll(`
      SELECT 
        r.*,
        q.title as quiz_title,
        q.description as quiz_description,
        q.category as quiz_category,
        q.time_limit as quiz_time_limit
      FROM results r
      JOIN quizzes q ON r.quiz_id = q.id
      WHERE r.id = ? AND r.user_id = ?
    `, [resultId, userId]);

    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Result not found'
      });
    }

    const result = results[0];

    const questions = await getAll(`
      SELECT 
        q.id,
        q.question_text,
        q.image_url,
        q.question_order
      FROM questions q
      WHERE q.quiz_id = ?
      ORDER BY q.question_order, q.id
    `, [result.quiz_id]);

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
      const correctOption = options.find(opt => opt.is_correct);
      question.correct_option_id = correctOption ? correctOption.id : null;
    }

    // ✅ parse آمن
   let userAnswers = {}
try {
  if (result.user_answers && typeof result.user_answers === 'string') {
    userAnswers = JSON.parse(result.user_answers)
  } else {
    userAnswers = {}
  }
} catch (e) {
  console.error("Error parsing user_answers:", e)
  userAnswers = {}
}


    res.json({
      success: true,
      result: {
        ...result,
        quiz: {
          id: result.quiz_id,
          title: result.quiz_title,
          description: result.quiz_description,
          category: result.quiz_category,
          time_limit: result.quiz_time_limit,
          questions
        },
        user_answers: userAnswers
      }
    });
  } catch (error) {
    console.error('Get result error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get user statistics
router.get('/stats/overview', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const basicStats = await getRow(`
      SELECT 
        COUNT(*) as total_quizzes,
        AVG(score) as average_score,
        MAX(score) as best_score,
        SUM(time_spent) as total_time,
        COUNT(CASE WHEN score >= 70 THEN 1 END) as passed_quizzes,
        COUNT(CASE WHEN score < 50 THEN 1 END) as failed_quizzes
      FROM results
      WHERE user_id = ?
    `, [userId]);

    // Monthly progress (MySQL version)
    const monthlyStats = await getAll(`
      SELECT 
        DATE_FORMAT(taken_at, '%Y-%m') as month,
        COUNT(*) as quizzes_count,
        AVG(score) as average_score
      FROM results
      WHERE user_id = ? AND taken_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(taken_at, '%Y-%m')
      ORDER BY month DESC
    `, [userId]);

    const categoryStats = await getAll(`
      SELECT 
        q.category,
        COUNT(r.id) as quizzes_count,
        AVG(r.score) as average_score,
        MAX(r.score) as best_score
      FROM results r
      JOIN quizzes q ON r.quiz_id = q.id
      WHERE r.user_id = ?
      GROUP BY q.category
      ORDER BY quizzes_count DESC
    `, [userId]);

    const recentActivity = await getAll(`
      SELECT 
        r.taken_at,
        r.score,
        q.title as quiz_title,
        q.category as quiz_category
      FROM results r
      JOIN quizzes q ON r.quiz_id = q.id
      WHERE r.user_id = ?
      ORDER BY r.taken_at DESC
      LIMIT 10
    `, [userId]);

    const stats = basicStats;
    stats.monthly_progress = monthlyStats;
    stats.category_performance = categoryStats;
    stats.recent_activity = recentActivity;

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get leaderboard (admin only)
router.get('/admin/leaderboard', verifyToken, requireAdmin, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const category = req.query.category;

    let query = `
      SELECT 
        u.id,
        u.name,
        u.email,
        COUNT(r.id) as total_quizzes,
        AVG(r.score) as average_score,
        MAX(r.score) as best_score,
        SUM(r.time_spent) as total_time
      FROM users u
      JOIN results r ON u.id = r.user_id
    `;

    const queryParams = [];

    if (category) {
      query += ` JOIN quizzes q ON r.quiz_id = q.id WHERE q.category = ?`;
      queryParams.push(category);
    }

    query += `
      GROUP BY u.id, u.name, u.email
      HAVING COUNT(r.id) >= 3
      ORDER BY average_score DESC, total_quizzes DESC
      LIMIT ?
    `;

    queryParams.push(limit);

    const leaderboard = await getAll(query, queryParams);

    res.json({
      success: true,
      leaderboard
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get quiz analytics (admin only)
router.get('/admin/quiz/:id/analytics', verifyToken, requireAdmin, async (req, res) => {
  try {
    const quizId = req.params.id;

    const quizRow = await getRow('SELECT id, title FROM quizzes WHERE id = ?', [quizId]);

    if (!quizRow) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    const overallStats = await getRow(`
      SELECT 
        COUNT(*) as total_attempts,
        AVG(score) as average_score,
        MIN(score) as lowest_score,
        MAX(score) as highest_score,
        AVG(time_spent) as average_time,
        COUNT(CASE WHEN score >= 70 THEN 1 END) as passed_attempts,
        COUNT(CASE WHEN score < 50 THEN 1 END) as failed_attempts
      FROM results
      WHERE quiz_id = ?
    `, [quizId]);

     const scoreDistribution = await getAll(`
      SELECT 
        CASE 
          WHEN score >= 90 THEN '90-100'
          WHEN score >= 80 THEN '80-89'
          WHEN score >= 70 THEN '70-79'
          WHEN score >= 60 THEN '60-69'
          WHEN score >= 50 THEN '50-59'
          ELSE '0-49'
        END as score_range,
        COUNT(*) as count
      FROM results
      WHERE quiz_id = ?
      GROUP BY score_range
      ORDER BY score_range
    `, [quizId]);

    // Get question difficulty analysis
    const questionStats = await getAll(`
      SELECT 
        q.id as question_id,
        q.question_text,
        COUNT(r.id) as total_attempts,
        COUNT(
          CASE 
            WHEN JSON_EXTRACT(r.user_answers, CONCAT('$.', q.id)) = o.id 
            THEN 1 END
        ) as correct_attempts,
        ROUND(
          (COUNT(
            CASE 
              WHEN JSON_EXTRACT(r.user_answers, CONCAT('$.', q.id)) = o.id 
              THEN 1 END
          ) / COUNT(r.id)) * 100, 2
        ) as success_rate
      FROM questions q
      JOIN options o ON q.id = o.question_id AND o.is_correct = TRUE
      LEFT JOIN results r ON q.quiz_id = r.quiz_id
      WHERE q.quiz_id = ?
      GROUP BY q.id, q.question_text, o.id
      ORDER BY success_rate ASC
    `, [quizId]);

    // Get recent attempts
    const recentAttempts = await getAll(`
      SELECT 
        r.id,
        r.score,
        r.taken_at,
        u.name as user_name
      FROM results r
      JOIN users u ON r.user_id = u.id
      WHERE r.quiz_id = ?
      ORDER BY r.taken_at DESC
      LIMIT 10
    `, [quizId]);

    res.json({
      success: true,
      quiz: quizRow,
      analytics: {
        overall_stats: overallStats,
        score_distribution: scoreDistribution,
        question_difficulty: questionStats,
        recent_attempts: recentAttempts
      }
    });
  } catch (error) {
    console.error('Get quiz analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;