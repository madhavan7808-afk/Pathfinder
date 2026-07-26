-- Schema for PathFinder project

PRAGMA foreign_keys = ON;

CREATE TABLE students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pretest_score REAL,
    average_time_per_module REAL,
    retention_rate REAL,
    cluster TEXT
);

CREATE TABLE topics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
);

CREATE TABLE prerequisites (
    topic_id INTEGER,
    prereq_id INTEGER,
    PRIMARY KEY (topic_id, prereq_id),
    FOREIGN KEY (topic_id) REFERENCES topics(id),
    FOREIGN KEY (prereq_id) REFERENCES topics(id)
);

CREATE TABLE progress (
    student_id INTEGER,
    topic_id INTEGER,
    score REAL,
    PRIMARY KEY (student_id, topic_id),
    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (topic_id) REFERENCES topics(id)
);
