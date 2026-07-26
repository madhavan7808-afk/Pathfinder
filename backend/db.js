// simple sqlite3 wrapper for project
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../db/pathfinder.db');

const db = new sqlite3.Database(dbPath);

// initialize schema if not exists
const initSql = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pretest_score REAL,
  average_time_per_module REAL,
  retention_rate REAL,
  cluster TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS topics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS prerequisites (
  topic_id INTEGER,
  prereq_id INTEGER,
  PRIMARY KEY (topic_id, prereq_id),
  FOREIGN KEY (topic_id) REFERENCES topics(id),
  FOREIGN KEY (prereq_id) REFERENCES topics(id)
);

CREATE TABLE IF NOT EXISTS topic_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  topic_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  order_num INTEGER,
  FOREIGN KEY (topic_id) REFERENCES topics(id)
);

CREATE TABLE IF NOT EXISTS mcq_questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  topic_id INTEGER NOT NULL,
  question TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_option TEXT NOT NULL,
  explanation TEXT,
  order_num INTEGER,
  FOREIGN KEY (topic_id) REFERENCES topics(id)
);

CREATE TABLE IF NOT EXISTS test_submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  topic_id INTEGER NOT NULL,
  score REAL NOT NULL,
  total_questions INTEGER NOT NULL,
  correct_answers INTEGER NOT NULL,
  submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (topic_id) REFERENCES topics(id)
);

CREATE TABLE IF NOT EXISTS student_skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  topic_id INTEGER NOT NULL,
  skill_level REAL DEFAULT 0,
  last_updated DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(student_id, topic_id),
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (topic_id) REFERENCES topics(id)
);

CREATE TABLE IF NOT EXISTS progress (
  student_id INTEGER,
  topic_id INTEGER,
  score REAL,
  PRIMARY KEY (student_id, topic_id),
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (topic_id) REFERENCES topics(id)
);
`;

const fs = require('fs');

function initialize() {
  db.exec(initSql, (err) => {
    if (err) console.error('DB init error', err);
    else {
      console.log('Database initialized');
      // load sample data if topics table empty
      db.get('SELECT COUNT(*) as cnt FROM topics', (e, row) => {
        if (!e && row.cnt === 0) {
          const sampleSql = fs.readFileSync(path.join(__dirname, '../db/sample_data.sql'), 'utf-8');
          db.exec(sampleSql, (err2) => {
            if (err2) console.error('Error inserting sample data', err2);
            else console.log('Sample data inserted');
          });
        }
      });
    }
  });
}

module.exports = { db, initialize };