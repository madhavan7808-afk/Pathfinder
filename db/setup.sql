-- PathFinder Database Setup
-- Complete schema with sample data for AI/ML curriculum

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pretest_score REAL NOT NULL,
    average_time_per_module REAL NOT NULL,
    retention_rate REAL NOT NULL,
    cluster TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS topics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    difficulty_level TEXT DEFAULT 'Intermediate'
);

CREATE TABLE IF NOT EXISTS prerequisites (
    topic_id INTEGER NOT NULL,
    prereq_id INTEGER NOT NULL,
    PRIMARY KEY (topic_id, prereq_id),
    FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE,
    FOREIGN KEY (prereq_id) REFERENCES topics(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS progress (
    student_id INTEGER NOT NULL,
    topic_id INTEGER NOT NULL,
    score REAL NOT NULL,
    completion_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (student_id, topic_id),
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
);

-- Insert AI/ML curriculum topics
INSERT OR IGNORE INTO topics (name, difficulty_level) VALUES
('Introduction to Machine Learning', 'Beginner'),
('Linear Algebra Basics', 'Beginner'),
('Statistics Fundamentals', 'Beginner'),
('Linear Regression', 'Intermediate'),
('Logistic Regression', 'Intermediate'),
('Decision Trees', 'Intermediate'),
('Clustering', 'Intermediate'),
('K-Means Clustering', 'Intermediate'),
('Support Vector Machines', 'Advanced'),
('Neural Networks', 'Advanced'),
('Deep Learning', 'Advanced'),
('Natural Language Processing', 'Advanced');

-- Insert prerequisites (representing dependency graph)
INSERT OR IGNORE INTO prerequisites (topic_id, prereq_id) VALUES
-- Linear Regression depends on: Intro ML, Linear Algebra, Statistics
((SELECT id FROM topics WHERE name='Linear Regression'), (SELECT id FROM topics WHERE name='Introduction to Machine Learning')),
((SELECT id FROM topics WHERE name='Linear Regression'), (SELECT id FROM topics WHERE name='Linear Algebra Basics')),
((SELECT id FROM topics WHERE name='Linear Regression'), (SELECT id FROM topics WHERE name='Statistics Fundamentals')),

-- Logistic Regression depends on: Linear Regression, Statistics
((SELECT id FROM topics WHERE name='Logistic Regression'), (SELECT id FROM topics WHERE name='Linear Regression')),
((SELECT id FROM topics WHERE name='Logistic Regression'), (SELECT id FROM topics WHERE name='Statistics Fundamentals')),

-- Decision Trees depends on: Intro ML, Statistics
((SELECT id FROM topics WHERE name='Decision Trees'), (SELECT id FROM topics WHERE name='Introduction to Machine Learning')),
((SELECT id FROM topics WHERE name='Decision Trees'), (SELECT id FROM topics WHERE name='Statistics Fundamentals')),

-- K-Means depends on: Clustering, Linear Algebra
((SELECT id FROM topics WHERE name='K-Means Clustering'), (SELECT id FROM topics WHERE name='Clustering')),
((SELECT id FROM topics WHERE name='K-Means Clustering'), (SELECT id FROM topics WHERE name='Linear Algebra Basics')),

-- Clustering depends on: Intro ML
((SELECT id FROM topics WHERE name='Clustering'), (SELECT id FROM topics WHERE name='Introduction to Machine Learning')),

-- SVM depends on: Linear Regression, Statistics
((SELECT id FROM topics WHERE name='Support Vector Machines'), (SELECT id FROM topics WHERE name='Linear Regression')),
((SELECT id FROM topics WHERE name='Support Vector Machines'), (SELECT id FROM topics WHERE name='Statistics Fundamentals')),

-- Neural Networks depends on: Linear Algebra, Logistic Regression
((SELECT id FROM topics WHERE name='Neural Networks'), (SELECT id FROM topics WHERE name='Linear Algebra Basics')),
((SELECT id FROM topics WHERE name='Neural Networks'), (SELECT id FROM topics WHERE name='Logistic Regression')),

-- Deep Learning depends on: Neural Networks
((SELECT id FROM topics WHERE name='Deep Learning'), (SELECT id FROM topics WHERE name='Neural Networks')),

-- NLP depends on: Deep Learning, Statistics
((SELECT id FROM topics WHERE name='Natural Language Processing'), (SELECT id FROM topics WHERE name='Deep Learning')),
((SELECT id FROM topics WHERE name='Natural Language Processing'), (SELECT id FROM topics WHERE name='Statistics Fundamentals'));
