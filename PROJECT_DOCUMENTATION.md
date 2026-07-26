# PathFinder: Intelligent Learning Dependency Mapper

## Project Abstract

PathFinder is an AI-driven personalized study path generator designed to solve student learning overload by intelligently mapping interdisciplinary dependencies between topics. The system combines Machine Learning clustering, Graph Theory (Topological Sort), and relational database management to create adaptive learning sequences tailored to individual student profiles.

**Problem Statement:**
Students often struggle with course overload and lack guidance on optimal learning sequences, leading to confusion about prerequisites and inefficient study patterns. Traditional curriculum design does not account for individual learning speeds, retention capabilities, or skill levels.

**Solution:**
PathFinder automatically:
1. Classifies students into learning profiles using unsupervised learning (K-Means)
2. Maps topic dependencies as a Directed Acyclic Graph (DAG)
3. Generates topologically-sorted learning paths respecting prerequisites
4. Dynamically re-evaluates and adjusts paths when students struggle
5. Injects remedial content when performance drops below threshold

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (React + Vite)                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │   Profile    │  │  Study Path  │  │   Roadmap    │       │
│  │   Input      │  │   Display    │  │   Viewer     │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
└───────────┬──────────────────────────────────────────────────┘
            │
            │ REST APIs
            ▼
┌─────────────────────────────────────────────────────────────┐
│               Backend (Node.js + Express)                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │  Student     │  │  Topological │  │  Progress    │       │
│  │  Management  │  │   Sort (DAA) │  │  Tracking    │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
└───────────┬──────────────────────────────────────────────────┘
            │
      ┌─────┴─────┐
      ▼           ▼
┌─────────────┐ ┌──────────────────────────────┐
│   SQLite    │ │  ML Service (Python)         │
│   Database  │ │  ┌──────────────────────────┐│
│             │ │  │  K-Means Clustering      ││
│ Topics      │ │  │  - Fast Track Learner    ││
│ Students    │ │  │  - Steady Pacer          ││
│ Prerequisites│ │  │  - Needs Reinforcement   ││
│ Progress    │ │  └──────────────────────────┘│
└─────────────┘ └──────────────────────────────┘
```

## Technology Stack

| Component       | Technology          | Purpose                              |
|-----------------|---------------------|--------------------------------------|
| Frontend        | React + Vite        | Interactive UI, routing              |
| Backend         | Node.js + Express   | RESTful APIs, orchestration          |
| Database        | SQLite              | Topic hierarchy, student data        |
| ML Service      | Python + scikit-learn| Student clustering                   |
| Algorithms      | Graph Theory        | Topological sorting, dependency graph|

## Key Features

### 1. **Student Profiling (ML Component)**
- **Input:** Pre-test score, learning speed, retention rate
- **Algorithm:** K-Means Unsupervised Clustering
- **Output:** Student Classification
  - **Fast Track Learner:** High score (>80), quick learning, high retention
  - **Steady Pacer:** Medium score (60-80), moderate speed, good retention
  - **Needs Foundational Reinforcement:** Low score (<60), slow learning, low retention

**Why Unsupervised Learning?**
- No pre-labeled student categories exist before system analysis
- K-Means automatically discovers natural groupings from the feature space
- Scalable and computationally efficient for real-time classification

### 2. **Curriculum Mapping (DAA - Graph Theory)**
- **Data Structure:** Directed Acyclic Graph (DAG)
  - Nodes = Topics
  - Edges = Prerequisites (topic A must be learned before topic B)
- **Algorithm:** Topological Sort (DFS-based)
- **Complexity:** O(V + E) where V = topics, E = prerequisites
- **Output:** Dependency-safe learning sequence

**Why Topological Sort?**
- Ensures no topic is attempted before its prerequisites
- Respects all dependency constraints simultaneously
- Optimal for curriculum planning in linear time

### 3. **Dynamic Intelligence**
When a student scores <50% on a quiz:
1. Re-run K-Means clustering with updated features (if available)
2. Re-classify student into potentially different learning profile
3. Insert remedial prerequisites from recursive prerequisite traversal
4. Regenerate learning path combining original + remedial topics
5. Update frontend roadmap dynamically

## Database Schema

### students
```sql
id (PK) | pretest_score | average_time_per_module | retention_rate | cluster | created_at
```

### topics
```sql
id (PK) | name | difficulty_level
```

### prerequisites (Self-Referencing)
```sql
topic_id (FK) | prereq_id (FK) -- Both reference topics.id
```

### progress
```sql
student_id (FK) | topic_id (FK) | score | completion_date
```

**Foreign Key Constraints:** Ensure referential integrity and automatic cascading deletes.

## API Endpoints

### POST /api/student
Create student profile and trigger ML clustering
- **Input:** `{pretest_score, average_time_per_module, retention_rate}`
- **Output:** `{id, cluster}`

### GET /api/study-path/:studentId
Retrieve personalized topologically-sorted study path
- **Output:** `{path: [{id, name, order}, ...]}`

### GET /api/roadmap/:studentId
Fetch visual roadmap with topic statuses
- **Output:** `{roadmap: [{id, name, status}, ...]}`

### GET /api/progress/:studentId
Get student's quiz scores across topics
- **Output:** `{progress: [{topicId, topicName, score}, ...]}`

### POST /api/progress/:studentId
Record quiz result and trigger re-evaluation if needed
- **Input:** `{topicId, score}`
- **Logic:** If score < 50, trigger K-Means re-clustering and add remedial topics

## Uniqueness & Innovation

1. **Integrated Multi-Disciplinary Approach:** Combines ML, DAA, and DBMS into a cohesive system
2. **Unsupervised Student Segmentation:** No labeled training data required
3. **Dynamic Path Regeneration:** Paths adapt in real-time based on performance
4. **Recursive Prerequisite Injection:** Automatically detects missing foundational topics
5. **Viva-Ready Architecture:** Clean, modular, well-commented code

## Real-World Applications

1. **Adaptive E-Learning Platforms** (Coursera, Udemy): Personalize course sequences
2. **College Curriculum Planning:** Design degree programs respecting skill progression
3. **Corporate Training:** Tailor upskilling paths based on employee profiles
4. **K-12 Education:** Identify learning gaps and provide targeted remediation
5. **Self-Paced Learning:** Guide independent learners through complex domains

## Setup Instructions

### Prerequisites
- Node.js 16+
- Python 3.8+
- npm/pip

### 1. Backend Setup
```bash
cd backend
npm install
npm start  # Runs on port 3000
```

### 2. ML Service Setup
```bash
cd ml_service
pip install -r requirements.txt
python kmeans_service.py  # Runs on port 5000
```

### 3. Database Setup
```bash
sqlite3 pathfinder.db < ../db/setup.sql
```

### 4. Frontend Setup
```bash
cd frontend
npm install
npm run dev  # Runs on port 5173
```

Navigate to `http://localhost:5173` in your browser.

## Project Structure

```
pathfinder/
├── frontend/              # React + Vite
│   ├── src/
│   │   ├── pages/        # ProfileInput, StudyPath, Roadmap, Progress
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── vite.config.ts
│   └── package.json
├── backend/              # Node.js + Express
│   ├── index.js          # Main server with REST APIs
│   ├── db.js             # Database initialization
│   └── package.json
├── ml_service/           # Python Flask
│   ├── kmeans_service.py # ML microservice
│   └── requirements.txt
└── db/                   # Database scripts
    ├── setup.sql         # Complete schema + sample data
    └── schema.sql        # Schema only
```

## Complexity Analysis

### Topological Sort
- **Time:** O(V + E) - Visit each vertex and edge once
- **Space:** O(V + E) - Adjacency list representation
- **Why:** Ensures all prerequisites are satisfied before attempting a topic

### K-Means Clustering
- **Time:** O(k × n × d × i) where k=clusters, n=samples, d=features, i=iterations
- **Space:** O(n × d) - Store feature matrix
- **Why:** Scales well for student population; k=3 fixed for this system

### Recursive Prerequisite Lookup
- **Time:** O(V + E) - Graph traversal using DFS/BFS
- **Space:** O(V) - Recursion stack depth
- **Why:** Ensures all transitive dependencies are captured

## Viva Q&A Preparation

**Q: Why use K-Means for student clustering?**
A: K-Means is unsupervised—we don't have pre-labeled student categories. It discovers natural groupings from feature space (score, speed, retention) and efficiently classifies new students in O(k × n × d) time.

**Q: How does topological sort ensure valid learning sequences?**
A: Topological sort respects all prerequisite edges; a topic only appears in the path after all its dependencies. This is O(V+E) and guarantees no circular dependencies.

**Q: What happens when a student fails a quiz?**
A: System re-runs clustering to possibly re-classify the student, then injects remedial prerequisites using recursive queries to ensure foundational gaps are filled.

**Q: How are prerequisites stored and queried?**
A: Prerequisites form a self-referencing table in SQLite with foreign keys. Recursive CTEs (Common Table Expressions) traverse the DAG in SQL, supporting arbitrary depth.

## Demo Scenario

1. **Student Registration:** Student inputs pre-test (45%), learning time (60 mins/module), retention (55%)
2. **ML Clustering:** System classifies as "Needs Foundational Reinforcement"
3. **Path Generation:** Topological sort produces: Linear Algebra → Statistics → Linear Regression → Clustering → K-Means
4. **Progress Tracking:** After first topic, student scores 35% (below 50%)
5. **Dynamic Re-evaluation:** System injects prerequisite "Discrete Math" and regenerates path
6. **Updated Roadmap:** Frontend displays new path dynamically

## Conclusion

PathFinder demonstrates enterprise-grade full-stack development combining AI (K-Means), algorithms (topological sort), and databases (relational design) into a production-ready educational platform. The system adapts in real-time, respects curriculum constraints, and provides personalized guidance at scale.

---

**Authors:** [Your Name]  
**Date:** March 2026  
**Institution:** [Your College]  
**Course:** [Course Code & Name]
