const mysql = require('mysql2/promise');
require('dotenv').config();

// Create connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'quiz_app',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 60000   // 👈 هذا البديل الصحيح لـ acquireTimeout/timeout
});



// Test connection
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Database connected successfully');
    connection.release();
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
};

// Initialize database tables
const initializeDatabase = async () => {
  try {
    const connection = await pool.getConnection();
  /*
    
    // Create users table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('user', 'admin') DEFAULT 'user',
        phone VARCHAR(20),
        bio TEXT,
        email_notifications BOOLEAN DEFAULT TRUE,
        dark_mode BOOLEAN DEFAULT FALSE,
        language VARCHAR(10) DEFAULT 'ar',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Create quizzes table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS quizzes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        category VARCHAR(100),
        time_limit INT DEFAULT NULL,
        is_active BOOLEAN DEFAULT TRUE,
        created_by INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    // Create questions table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS questions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        quiz_id INT NOT NULL,
        question_text TEXT NOT NULL,
        image_url VARCHAR(500),
        question_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
      )
    `);

    // Create options table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS options (
        id INT AUTO_INCREMENT PRIMARY KEY,
        question_id INT NOT NULL,
        option_text TEXT NOT NULL,
        is_correct BOOLEAN DEFAULT FALSE,
        option_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
      )
    `);

    // Create results table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS results (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        quiz_id INT NOT NULL,
        score DECIMAL(5,2) NOT NULL,
        correct_answers INT NOT NULL,
        incorrect_answers INT NOT NULL,
        total_questions INT NOT NULL,
        time_spent INT DEFAULT NULL,
        user_answers JSON,
        taken_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
      )
    `);

    // Create indexes for better performance
    await connection.execute(`
      CREATE INDEX IF NOT EXISTS idx_quizzes_category ON quizzes(category)
    `);
    
    await connection.execute(`
      CREATE INDEX IF NOT EXISTS idx_questions_quiz_id ON questions(quiz_id)
    `);
    
    await connection.execute(`
      CREATE INDEX IF NOT EXISTS idx_options_question_id ON options(question_id)
    `);
    
    await connection.execute(`
      CREATE INDEX IF NOT EXISTS idx_results_user_id ON results(user_id)
    `);
    
    await connection.execute(`
      CREATE INDEX IF NOT EXISTS idx_results_quiz_id ON results(quiz_id)
    `);

  */

    console.log('✅ Database tables initialized successfully');
    connection.release();
  } catch (error) {
    console.error('❌ Error initializing database:', error.message);
  }
};

module.exports = {
  pool,
  testConnection,
  initializeDatabase
};


// Helper to run queries and normalize return shape between SELECT and DML
const runQuery = async (sql, params = []) => {
  const [rows] = await pool.execute(sql, params);

  // For SELECT queries rows will be an array
  if (Array.isArray(rows)) {
    return { rows };
  }

  // For INSERT/UPDATE/DELETE rows will be an OkPacket-like object
  return {
    id: rows.insertId || null,
    changes: rows.affectedRows || 0,
    result: rows
  };
};

const getRow = async (sql, params = []) => {
  const [rows] = await pool.execute(sql, params);
  if (Array.isArray(rows) && rows.length > 0) return rows[0];
  return null;
};

const getAll = async (sql, params = []) => {
  const [rows] = await pool.execute(sql, params);
  return Array.isArray(rows) ? rows : [];
};

module.exports = {
  pool,
  testConnection,
  initializeDatabase,
  runQuery,
  getRow,
  getAll
};
