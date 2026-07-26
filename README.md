# PathFinder – Intelligent Learning Dependency Mapper

## Project Abstract
PathFinder is an AI-driven academic tool designed to help college students
navigate complex learning materials. By combining machine learning,
design and analysis of algorithms (DAA), and database management systems
(DBMS), the system generates personalized study sequences and visual
roadmaps tailored to each student's strengths and weaknesses.

## Problem Statement
Students often face information overload in technical courses. Without a
clear learning path, they may waste time on topics they are not ready for or
miss foundational concepts. PathFinder addresses this by automatically
mapping prerequisite relationships and adapting to individual learning
profiles.

## System Architecture
1. **Frontend (React + Vite)** – user interface for profile input, viewing
   study paths, visual roadmap, and tracking progress.
2. **Backend (Node.js + Express)** – REST API handling student data,
   retrieving topics from SQL, invoking ML service, and computing
   dependency-safe sequences using graph algorithms.
3. **Database (SQLite/SQL)** – relational schema with students, topics,
   prerequisites, and progress. Recursive queries support DAG traversal.
4. **ML Microservice (Python/Flask)** – K-Means clustering with
   features like pre-test score to classify learning pace.
5. **Integration Flow** – React → Express → Python ML → SQL → React.

## AIML, DAA, DBMS Justification
- **AIML**: Unsupervised learning (K-Means) groups students without labeled
  data, reflecting real-world ambiguity in learner categories.
- **DAA**: Topological sort on a DAG ensures all prerequisites are satisfied
  before advancing; complexity O(V+E) where V is topics, E is edges.
- **DBMS**: Relational design enforces data integrity via foreign keys and
  allows recursive SQL for prerequisite traversal.

## Unique Features
- **Dynamic Intelligence**: Failing a quiz triggers re-clustering and
  insertion of remedial topics, resulting in an updated study path.
- **Visual Roadmap**: Graph-like progression tracker displaying topic
  status.
- **Full-stack Academic Demo**: Combines ML, algorithms, and databases in a
  cohesive project suitable for viva and grading.

## Real-world Applications
This system could power adaptive learning platforms, corporate training
portals, or any environment where personalized knowledge acquisition and
dependent topic ordering are critical.

## Setup and Running

### Prerequisites
- Node.js 16+, Python 3.8+, npm/pip installed

### Quick Start (3 Terminals)

**Terminal 1: Backend (Port 3000)**
```bash
cd backend
npm install
npm start
```

**Terminal 2: ML Service (Port 5000)**
```bash
cd ml_service
pip install -r requirements.txt
python kmeans_service.py
```

**Terminal 3: Frontend (Port 5173)**
```bash
cd frontend
npm install
npm run dev
```

**Browser:** Open `http://localhost:5173`

### Database Setup
```bash
sqlite3 db/pathfinder.db < db/setup.sql
```

## Code Organization
```
pathfinder/
├── frontend/
│   ├── src/pages/          # ProfileInput, StudyPath, Roadmap, Progress
│   ├── src/App.tsx         # Router setup
│   └── vite.config.ts      # Proxy to backend
├── backend/
│   ├── index.js            # Express server with REST APIs
│   ├── db.js               # SQLite connection & schema
│   └── package.json        # express, cors, axios
├── ml_service/
│   ├── kmeans_service.py   # K-Means clustering (Flask)
│   └── requirements.txt    # flask, scikit-learn
└── db/
    └── setup.sql           # Complete schema + sample data
```

## Key Algorithms

### 1. K-Means Clustering (AIML)
```python
# Input: pretest_score, average_time_per_module, retention_rate
# Output: "Fast Track Learner" | "Steady Pacer" | "Needs Foundational Reinforcement"
# Why Unsupervised? No pre-labeled categories; model discovers natural groupings
# Complexity: O(k·n·d·i) - Very efficient for real-time classification
```

### 2. Topological Sort (DAA)
```sql
-- Recursive SQL to order topics respecting prerequisites
-- WITH RECURSIVE finds all dependencies and orders by depth
-- Complexity: O(V + E) - Linear time on topics and edges
-- Ensures no topic appears before its prerequisites
```

### 3. Recursive Prerequisite Lookup
```sql
-- Transitive closure to find all (direct + indirect) prerequisites
-- Used when student fails to inject remedial topics
-- Complexity: O(V + E) - Graph traversal
```

## API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| /api/student | POST | Create student & KMeans classify |
| /api/study-path/:id | GET | Topo-sorted learning sequence |
| /api/roadmap/:id | GET | Visual progress tracker |
| /api/progress/:id | GET | Quiz scores per topic |
| /api/progress/:id | POST | Record quiz (triggers re-eval if score<50) |

## Sample Data

12 AI/ML topics with realistic prerequisites:
```
Introduction to Machine Learning (root)
  ├── Linear Algebra Basics
  │   └── Linear Regression
  │       ├── Logistic Regression
  │       └── SVM
  ├── Statistics Fundamentals
  │   └── Decision Trees
  └── Clustering
      └── K-Means
```

## Dynamic Intelligence Example

1. **Student inputs:** Pre-test=45%, Speed=60min/module, Retention=55%
2. **K-Means clusters:** "Needs Foundational Reinforcement"
3. **Topo sort path:** Intro → LinAlg → Stats → LinReg → Clustering
4. **Quiz taken:** Student scores 35% on "Linear Regression"
5. **Trigger:** score < 50%
6. **Re-cluster:** Student still in same cluster (no real change)
7. **Find remedials:** SELECT all prerequisites of "Linear Regression"
8. **Inject:** "Discrete Math" (simulated prerequisite) added to path
9. **Update UI:** Frontend dynamically shows new path

## Database Schema with Comments

```sql
-- Students with ML-determined learning profile
CREATE TABLE students (
    id INTEGER PRIMARY KEY,                    -- Unique student
    pretest_score REAL,                        -- ML feature 1
    average_time_per_module REAL,              -- ML feature 2
    retention_rate REAL,                       -- ML feature 3
    cluster TEXT                               -- ML output
);

-- Course topics (AI/ML curriculum)
CREATE TABLE topics (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    difficulty_level TEXT
);

-- Self-referencing prerequisites (forms DAG)
CREATE TABLE prerequisites (
    topic_id INTEGER,                          -- What topic
    prereq_id INTEGER,                         -- Depends on this
    PRIMARY KEY (topic_id, prereq_id),
    FOREIGN KEY (topic_id) REFERENCES topics(id),
    FOREIGN KEY (prereq_id) REFERENCES topics(id)
);

-- Track student progress
CREATE TABLE progress (
    student_id INTEGER,
    topic_id INTEGER,
    score REAL,                                -- Quiz score
    PRIMARY KEY (student_id, topic_id),
    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (topic_id) REFERENCES topics(id)
);
```

## Viva Key Points

✅ **Full Integration:** React → Express → Python → SQLite → React
✅ **Unsupervised Learning:** K-Means discovers clusters without labeled data
✅ **Graph Algorithms:** Topological sort ensures valid learning order
✅ **Database Design:** Relational schema with recursive queries
✅ **Dynamic Adaptation:** Real-time path regeneration on quiz failure
✅ **Production-Ready:** Error handling, modular code, clear comments
✅ **Scalable:** O(V+E) complexity for any curriculum size

## Complexity Justification

| Component | Complexity | Justification |
|-----------|-----------|----|
| Topological Sort | O(V+E) | DFS visits each vertex and edge once |
| K-Means | O(k·n·d·i) | k=3 clusters, n=students, d=3 features |
| Prereq Lookup | O(V+E) | Recursive SQL traverses graph |
| Study Path Gen | O(V+E) | Single topo-sort call |

## What Makes This Project Unique

1. **Multi-disciplinary Integration:** ML + Algorithms + DBMS in one system
2. **No Labeled Data:** Unsupervised learning adapts without pre-categories
3. **Dynamic Paths:** Respects both performance AND prerequisites
4. **Recursive SQL:** Handles arbitrary prerequisite depth elegantly
5. **Production-Ready:** Full error handling, modular, viva-friendly

## Real-World Use Cases

- **Adaptive E-Learning:** Personalize Coursera/Udemy sequences
- **University Curriculum:** Design degree programs respecting prerequisites
- **Corporate Training:** Tailor skill development paths
- **Self-Paced Learning:** Guide independent learners through complex topics
- **K-12 Education:** Identify gaps and provide targeted remediation

---

**For Viva:** All code is well-commented. Refer to algorithm explanations in
docstrings and inline comments throughout the codebase.