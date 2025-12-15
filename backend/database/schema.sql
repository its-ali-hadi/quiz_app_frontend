-- Quiz App Database Schema
-- Create database
CREATE DATABASE IF NOT EXISTS quiz_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE quiz_app;

-- Users table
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
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
);

-- Quizzes table
CREATE TABLE IF NOT EXISTS quizzes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    time_limit INT DEFAULT NULL COMMENT 'Time limit in minutes',
    is_active BOOLEAN DEFAULT TRUE,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_category (category),
    INDEX idx_is_active (is_active),
    INDEX idx_created_by (created_by)
);

-- Questions table
CREATE TABLE IF NOT EXISTS questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    quiz_id INT NOT NULL,
    question_text TEXT NOT NULL,
    image_url VARCHAR(500),
    question_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
    INDEX idx_quiz_id (quiz_id),
    INDEX idx_question_order (question_order)
);

-- Options table
CREATE TABLE IF NOT EXISTS options (
    id INT AUTO_INCREMENT PRIMARY KEY,
    question_id INT NOT NULL,
    option_text TEXT NOT NULL,
    is_correct BOOLEAN DEFAULT FALSE,
    option_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
    INDEX idx_question_id (question_id),
    INDEX idx_is_correct (is_correct),
    INDEX idx_option_order (option_order)
);

-- Results table
CREATE TABLE IF NOT EXISTS results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    quiz_id INT NOT NULL,
    score DECIMAL(5,2) NOT NULL COMMENT 'Score as percentage',
    correct_answers INT NOT NULL,
    incorrect_answers INT NOT NULL,
    total_questions INT NOT NULL,
    time_spent INT DEFAULT NULL COMMENT 'Time spent in seconds',
    user_answers JSON COMMENT 'User answers as JSON object',
    taken_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_quiz_id (quiz_id),
    INDEX idx_taken_at (taken_at),
    INDEX idx_score (score)
);

-- Insert sample admin user
INSERT INTO users (name, email, password, role) VALUES 
('Admin User', 'admin@quizapp.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj8Qj8Qj8Qj8', 'admin')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Insert sample quizzes
INSERT INTO quizzes (title, description, category, time_limit, created_by) VALUES 
('اختبار البرمجة الأساسية', 'اختبار شامل في أساسيات البرمجة والمفاهيم الأساسية', 'programming', 30, 1),
('اختبار الرياضيات', 'اختبار في الرياضيات الأساسية والجبر', 'math', 20, 1),
('اختبار التاريخ الإسلامي', 'اختبار في التاريخ الإسلامي والحضارة العربية', 'history', 25, 1),
('اختبار العلوم العامة', 'اختبار في العلوم الطبيعية والفيزياء والكيمياء', 'science', 15, 1),
('اختبار اللغة الإنجليزية', 'اختبار في قواعد اللغة الإنجليزية والمفردات', 'language', 20, 1)
ON DUPLICATE KEY UPDATE title = VALUES(title);

-- Insert sample questions for first quiz
INSERT INTO questions (quiz_id, question_text, question_order) VALUES 
(1, 'ما هي لغة البرمجة الأكثر استخداماً في تطوير الويب؟', 1),
(1, 'ما هو الـ HTML؟', 2),
(1, 'ما هو الـ CSS؟', 3),
(1, 'ما هو الـ JavaScript؟', 4),
(1, 'ما هو الـ API؟', 5)
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

-- Insert sample options for questions
INSERT INTO options (question_id, option_text, is_correct, option_order) VALUES 
-- Question 1 options
(1, 'Python', FALSE, 1),
(1, 'JavaScript', TRUE, 2),
(1, 'Java', FALSE, 3),
(1, 'C++', FALSE, 4),

-- Question 2 options
(2, 'لغة برمجة', FALSE, 1),
(2, 'لغة ترميز النص التشعبي', TRUE, 2),
(2, 'قاعدة بيانات', FALSE, 3),
(2, 'إطار عمل', FALSE, 4),

-- Question 3 options
(3, 'لغة برمجة', FALSE, 1),
(3, 'لغة تنسيق صفحات الويب', TRUE, 2),
(3, 'قاعدة بيانات', FALSE, 3),
(3, 'خادم ويب', FALSE, 4),

-- Question 4 options
(4, 'لغة تنسيق', FALSE, 1),
(4, 'لغة برمجة للواجهة الأمامية', TRUE, 2),
(4, 'قاعدة بيانات', FALSE, 3),
(4, 'إطار عمل', FALSE, 4),

-- Question 5 options
(5, 'واجهة برمجة التطبيقات', TRUE, 1),
(5, 'قاعدة بيانات', FALSE, 2),
(5, 'لغة برمجة', FALSE, 3),
(5, 'خادم ويب', FALSE, 4)
ON DUPLICATE KEY UPDATE option_text = VALUES(option_text);

-- Create views for better performance
CREATE OR REPLACE VIEW quiz_stats AS
SELECT 
    q.id,
    q.title,
    q.category,
    COUNT(DISTINCT qu.id) as questions_count,
    COUNT(DISTINCT r.id) as total_attempts,
    AVG(r.score) as average_score,
    MAX(r.score) as highest_score,
    MIN(r.score) as lowest_score
FROM quizzes q
LEFT JOIN questions qu ON q.id = qu.quiz_id
LEFT JOIN results r ON q.id = r.quiz_id
WHERE q.is_active = TRUE
GROUP BY q.id, q.title, q.category;

CREATE OR REPLACE VIEW user_stats AS
SELECT 
    u.id,
    u.name,
    u.email,
    COUNT(r.id) as total_quizzes,
    AVG(r.score) as average_score,
    MAX(r.score) as best_score,
    SUM(r.time_spent) as total_time_spent,
    COUNT(CASE WHEN r.score >= 70 THEN 1 END) as passed_quizzes
FROM users u
LEFT JOIN results r ON u.id = r.user_id
GROUP BY u.id, u.name, u.email;
