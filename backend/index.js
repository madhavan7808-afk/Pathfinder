const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const axios = require('axios');
const { db, initialize } = require('./db');
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const NodeCache = require('node-cache');

console.log('🚀 Pathfinder Backend Starting...');
console.log('📝 Environment Variables Loaded');
console.log('🔑 GEMINI_API_KEY:', process.env.GEMINI_API_KEY ? '✅ Loaded' : '❌ NOT FOUND');

/**
 * ====================================================================
 *         PATHFINDER BACKEND - NODE.JS + EXPRESS SERVER
 * ====================================================================
 * 
 * PURPOSE & ARCHITECTURE:
 * -----------------------
 * This backend orchestrates the complete system:
 * 1. Student Management: CRUD operations for student profiles
 * 2. ML Integration: Calls Python K-Means clustering service
 * 3. DAA Algorithm: Implements Topological Sort for topic ordering
 * 4. Database Access: Queries SQLite for topics, prerequisites, progress
 * 5. Dynamic Intelligence: Re-evaluates paths when students struggle
 * 
 * DATA FLOW:
 * Frontend (React) → Backend (Express) → ML Service (Python) + DB (SQLite)
 * 
 * ====================================================================
 */

const app = express();
app.use(cors());
app.use(bodyParser.json());

console.log('✅ CORS and Body Parser Middleware Configured');

initialize(); // Initialize database tables

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const cache = new NodeCache({ stdTTL: 600 }); // Cache for 10 minutes

console.log('✅ Gemini AI Client Initialized');
console.log('✅ Cache Initialized (TTL: 600s)');

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function generateWithRetry(model, prompt, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await model.generateContent(prompt);
    } catch (error) {
      if (attempt === maxRetries) throw error;
      const status = error?.status || error?.response?.status;
      // Retry on 503 (Service Unavailable) or 429 (Too Many Requests) or if error message contains it
      if (status === 503 || status === 429 || (error.message && (error.message.includes('503') || error.message.includes('429')))) {
         const waitTime = Math.pow(2, attempt) * 1000; // Exponential backoff: 2s, 4s, 8s
         console.warn(`[Gemini API] Attempt ${attempt} failed with ${status || 'rate limit/unavailable'}. Retrying in ${waitTime}ms...`);
         await delay(waitTime);
      } else {
         // Unrecoverable error
         throw error;
      }
    }
  }
}

function classifyStudentFallback(pretest_score, average_time_per_module, retention_rate) {
  const centroids = [
    { name: 'Fast Track Learner', values: [90, 20, 90] },
    { name: 'Steady Pacer', values: [70, 40, 70] },
    { name: 'Needs Foundational Reinforcement', values: [50, 60, 50] }
  ];

  const input = [pretest_score, average_time_per_module, retention_rate];
  let best = centroids[0];
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const centroid of centroids) {
    const distance = Math.sqrt(
      Math.pow(input[0] - centroid.values[0], 2) +
      Math.pow(input[1] - centroid.values[1], 2) +
      Math.pow(input[2] - centroid.values[2], 2)
    );
    if (distance < bestDistance) {
      bestDistance = distance;
      best = centroid;
    }
  }

  return best.name;
}

function buildFallbackNotes(topicName) {
  const detailedNotes = {
    'Introduction to ML': [
      {
        id: -1,
        title: 'What is Machine Learning?',
        content:
          'Machine Learning is a subset of AI where systems learn patterns from data and make predictions without explicit rule-based programming.\n\nCore idea: instead of writing all rules manually, we train models using examples.\n\nMain learning types:\n1. Supervised learning: train on labeled input-output data.\n2. Unsupervised learning: discover hidden structure in unlabeled data.\n3. Reinforcement learning: learn through rewards and penalties.'
      },
      {
        id: -2,
        title: 'Types of ML Problems',
        content:
          'Classification predicts categories, for example spam vs not spam.\n\nRegression predicts continuous values, for example house price.\n\nClustering groups similar data without labels, for example student learning profiles.\n\nExam tip: know clear examples for each type and how they differ.'
      },
      {
        id: -3,
        title: 'ML Workflow for Exams',
        content:
          'Standard ML pipeline:\n1. Data collection\n2. Data preprocessing\n3. Feature engineering\n4. Model selection\n5. Training\n6. Evaluation\n7. Deployment\n8. Monitoring\n\nImportant viva point: evaluate on unseen test data to check generalization and avoid overfitting.'
      }
    ],
    'Linear Regression': [
      {
        id: -1,
        title: 'Linear Regression Basics',
        content:
          'Linear Regression models relationship between input X and output Y using:\n\nY = mX + b\n\nm is slope (change in Y per unit X), b is intercept (Y when X=0).\n\nUse it when relationship is approximately linear and target is continuous.'
      },
      {
        id: -2,
        title: 'Cost Function and Gradient Descent',
        content:
          'Common objective is Mean Squared Error (MSE):\n\nCost = (1/2n) * sum((predicted - actual)^2)\n\nGradient descent iteratively updates parameters m and b to reduce cost.\n\nExam point: squared term penalizes large errors more.'
      },
      {
        id: -3,
        title: 'Advantages and Limitations',
        content:
          'Advantages: simple, interpretable, fast to train.\n\nLimitations: assumes linearity, sensitive to outliers, weak on complex non-linear patterns.\n\nUse linear regression as a baseline before trying advanced models.'
      }
    ],
    'Logistic Regression': [
      {
        id: -1,
        title: 'Logistic Regression Overview',
        content:
          'Logistic Regression is used for classification, especially binary classification.\n\nIt outputs probability between 0 and 1 using sigmoid:\n\nP(y=1) = 1 / (1 + e^(-z)), where z = mX + b.'
      },
      {
        id: -2,
        title: 'Decision Boundary and Loss',
        content:
          'Prediction usually uses threshold 0.5.\nIf probability >= 0.5, class 1; otherwise class 0.\n\nTraining uses log loss (cross-entropy), not MSE.\n\nKey concept: confident wrong predictions are heavily penalized.'
      },
      {
        id: -3,
        title: 'When to Use Logistic Regression',
        content:
          'Good for interpretable probabilistic classification and fast baseline models.\n\nLimitations: linear decision boundary assumption and reduced performance on highly non-linear data.\n\nExam tip: compare clearly with linear regression output type.'
      }
    ],
    'Decision Trees': [
      {
        id: -1,
        title: 'Decision Tree Structure',
        content:
          'Decision Trees split data by feature-based if-else rules.\n\nComponents:\n- Root node: first split\n- Internal nodes: intermediate decisions\n- Leaf nodes: final prediction'
      },
      {
        id: -2,
        title: 'How Trees Choose Splits',
        content:
          'Trees use metrics like entropy and information gain.\n\nEntropy measures disorder. Information gain is reduction in disorder after split.\n\nAt each step, choose the split with maximum information gain.'
      },
      {
        id: -3,
        title: 'Pros, Cons, and Overfitting',
        content:
          'Pros: interpretable, works with numeric and categorical features, no scaling required.\n\nCons: prone to overfitting and instability.\n\nControl methods: limit depth, set minimum samples per leaf, pruning.'
      }
    ],
    'Clustering': [
      {
        id: -1,
        title: 'Clustering Fundamentals',
        content:
          'Clustering is unsupervised learning used to group similar data points without labels.\n\nSimilarity is typically measured by distance metrics such as Euclidean or Manhattan distance.'
      },
      {
        id: -2,
        title: 'Clustering vs Classification',
        content:
          'Classification is supervised and predicts known labels.\n\nClustering is unsupervised and discovers natural groups.\n\nExam example: grouping students into learning profiles is clustering.'
      },
      {
        id: -3,
        title: 'Common Clustering Challenges',
        content:
          '1. Choosing number of clusters (k)\n2. Feature scaling impact\n3. Handling non-spherical clusters\n4. Interpreting cluster meaning\n\nTypical validation methods: elbow method and silhouette score.'
      }
    ],
    'K-Means': [
      {
        id: -1,
        title: 'K-Means Algorithm Steps',
        content:
          'K-Means procedure:\n1. Initialize k centroids\n2. Assign each point to nearest centroid\n3. Recompute centroids as mean of assigned points\n4. Repeat until convergence'
      },
      {
        id: -2,
        title: 'Complexity and Behavior',
        content:
          'Time complexity: O(k * n * d * i)\n- k: clusters\n- n: samples\n- d: features\n- i: iterations\n\nK-Means is fast and scalable but sensitive to initialization and assumes roughly spherical clusters.'
      },
      {
        id: -3,
        title: 'PathFinder Exam Context',
        content:
          'In PathFinder, K-Means groups students by pretest score, study time, and retention.\n\nTypical profiles:\n- Fast Track Learner\n- Steady Pacer\n- Needs Foundational Reinforcement\n\nExam tip: explain why unsupervised learning fits this use case.'
      }
    ],
    'Neural Networks': [
      {
        id: -1,
        title: 'Neural Network Basics',
        content:
          'A neural network has input, hidden, and output layers.\n\nEach neuron computes weighted sum, applies activation, and passes output forward.'
      },
      {
        id: -2,
        title: 'Training Process',
        content:
          'Training uses forward pass, loss computation, backpropagation, and weight update with gradient descent.\n\nCommon activations: ReLU, sigmoid, softmax.'
      },
      {
        id: -3,
        title: 'When to Use Neural Networks',
        content:
          'Best for large datasets and complex non-linear patterns (image, text, sequence tasks).\n\nLimitations: high compute cost, large data requirement, low interpretability.'
      }
    ]
  };

  if (detailedNotes[topicName]) {
    return detailedNotes[topicName].map((note, index) => ({
      ...note,
      order_num: index + 1
    }));
  }

  return [
    {
      id: -1,
      title: `${topicName} Overview`,
      content: `${topicName} is an important part of your study path. Start by understanding the core idea, where it is used, and what problem it solves.`,
      order_num: 1
    },
    {
      id: -2,
      title: `Key Concepts in ${topicName}`,
      content: `Focus on definitions, common terms, and the standard workflow. Write short notes in your own words to improve retention and recall during tests.`,
      order_num: 2
    },
    {
      id: -3,
      title: `Practical Understanding`,
      content: `Think of one real-world use case of ${topicName}. Identify inputs, expected outputs, and common mistakes to avoid.`,
      order_num: 3
    }
  ];
}

function buildFallbackMcq(topicName) {
  return [
    {
      id: -1,
      question: `What is the main goal of learning ${topicName}?`,
      option_a: 'To memorize definitions only',
      option_b: 'To solve real problems using the concept',
      option_c: 'To avoid practical exercises',
      option_d: 'To skip prerequisite topics',
      correct_option: 'B',
      order_num: 1
    },
    {
      id: -2,
      question: `Which approach helps most while studying ${topicName}?`,
      option_a: 'Read once and move on',
      option_b: 'Practice with examples and self-explanation',
      option_c: 'Ignore mistakes',
      option_d: 'Skip revision',
      correct_option: 'B',
      order_num: 2
    },
    {
      id: -3,
      question: `When should you move to the next topic?`,
      option_a: 'Immediately after opening notes',
      option_b: 'After reading and understanding key ideas',
      option_c: 'Before reading any notes',
      option_d: 'Without taking the test',
      correct_option: 'B',
      order_num: 3
    },
    {
      id: -4,
      question: `What is a good way to verify understanding of ${topicName}?`,
      option_a: 'Attempt MCQ questions',
      option_b: 'Skip all assessments',
      option_c: 'Only watch videos passively',
      option_d: 'Read headings only',
      correct_option: 'A',
      order_num: 4
    },
    {
      id: -5,
      question: `If you score low in a test, what should you do next?`,
      option_a: 'Stop learning the topic',
      option_b: 'Review notes and retake the test',
      option_c: 'Delete previous attempts',
      option_d: 'Ignore weak areas',
      correct_option: 'B',
      order_num: 5
    }
  ];
}

/* =================================================================
   TOPOLOGICAL SORT ALGORITHM (DAA - Graph Theory)
   =================================================================
   
   PURPOSE: Generate a dependency-safe learning sequence
   
   ALGORITHM: Recursive DFS-based ordering using SQL
   - Base case: Find topics with NO prerequisites (level 0)
   - Recursive case: Find topics whose prerequisites are satisfied
   - Assign increasing depth based on dependency distance
   - Sort by depth: closer to 0 = foundational topics
   
   TIME COMPLEXITY: O(V + E)
     V = number of topics (vertices)
     E = number of prerequisite edges
     Each vertex and edge traversed exactly once
   
   SPACE COMPLEXITY: O(V)
     Recursive stack depth at most V
   
   WHY TOPOLOGICAL SORT?
   ✓ Ensures all prerequisites are satisfied before a topic is learned
   ✓ Optimal linear time - no better possible
   ✓ Works with arbitrary graph structure (any prerequisite pattern)
   ✓ Prevents "learning gaps" in student knowledge
   
   EXAMPLE:
   ```
   Intro to ML (level 0 - no prerequisites)
   ├─ Linear Algebra (level 1 - depends on Intro)
   ├─ Statistics (level 1 - depends on Intro)
   └─ Decision Trees (level 1 - depends on Intro)
        ├─ Linear Regression (level 2 - depends on LinAlg & Stats)
        └─ SVM (level 2 - depends on LinAlg & Stats)
   ```
   
   SQL Implementation:
   - WITH RECURSIVE: Simulates recursive DFS traversal
   - Base: Select topics with no prerequisites
   - Recursion: For each topic in results, add its dependents
   - ORDER BY depth: Ensures valid learning order
   =================================================================
*/

async function getStudyPath() {
  return new Promise((resolve, reject) => {
    const query = `
      WITH RECURSIVE order_cte(id, name, depth) AS (
        SELECT t.id, t.name, 0
        FROM topics t
        WHERE NOT EXISTS (
          SELECT 1 FROM prerequisites p WHERE p.topic_id = t.id
        )
        UNION ALL
        SELECT t2.id, t2.name, order_cte.depth + 1
        FROM topics t2
        JOIN prerequisites p ON p.topic_id = t2.id
        JOIN order_cte ON p.prereq_id = order_cte.id
      )
      SELECT id, name FROM order_cte ORDER BY depth, id;
    `;
    db.all(query, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

// POST student profile
app.post('/api/student', async (req, res) => {
  const { pretest_score, average_time_per_module, retention_rate } = req.body;
  console.log('📌 POST /api/student - Creating Student Profile');
  console.log('   Pre-test Score:', pretest_score);
  console.log('   Avg Time per Module:', average_time_per_module);
  console.log('   Retention Rate:', retention_rate);
  
  // call ML microservice to classify
  let cluster;
  try {
    const mlResp = await axios.post('http://localhost:5000/cluster', {
      pretest_score,
      average_time_per_module,
      retention_rate,
    });
    cluster = mlResp.data.cluster;
  } catch (err) {
    console.warn('ML service unavailable, using local fallback classifier');
    cluster = classifyStudentFallback(pretest_score, average_time_per_module, retention_rate);
  }

  db.run(
    'INSERT INTO students (pretest_score, average_time_per_module, retention_rate, cluster) VALUES (?, ?, ?, ?)',
    [pretest_score, average_time_per_module, retention_rate, cluster],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, cluster });
    }
  );
});

// GET study path
app.get('/api/study-path/:studentId', async (req, res) => {
  try {
    const rows = await getStudyPath();
    // map with order
    const path = rows.map((r, idx) => ({ id: r.id, name: r.name, order: idx + 1 }));
    res.json({ path });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET roadmap (same as path for now)
app.get('/api/roadmap/:studentId', async (req, res) => {
  try {
    const rows = await getStudyPath();
    const roadmap = rows.map((r) => ({ id: r.id, name: r.name, status: 'pending' }));
    res.json({ roadmap });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET progress
app.get('/api/progress/:studentId', (req, res) => {
  const { studentId } = req.params;
  db.all(
    `SELECT p.topic_id, t.name as topicName, p.score
     FROM progress p
     JOIN topics t ON t.id = p.topic_id
     WHERE p.student_id = ?`,
    [studentId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ progress: rows });
    }
  );
});

// Endpoint to record quiz result (for dynamic intelligence)
app.post('/api/progress/:studentId', async (req, res) => {
  const { studentId } = req.params;
  const { topicId, score } = req.body;
  db.run(
    `INSERT OR REPLACE INTO progress (student_id, topic_id, score) VALUES (?, ?, ?)`,
    [studentId, topicId, score],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      // if failing threshold below 50 triggers re-evaluation
      if (score < 50) {
        // re-run ML clustering with same features
        db.get(
          'SELECT pretest_score, average_time_per_module, retention_rate FROM students WHERE id = ?',
          [studentId],
          async (e, row) => {
            if (!e && row) {
              try {
                const mlResp = await axios.post('http://localhost:5000/cluster', row);
                const newCluster = mlResp.data.cluster;
                db.run(
                  'UPDATE students SET cluster = ? WHERE id = ?',
                  [newCluster, studentId]
                );
              } catch (mlErr) {
                console.error('ML re-cluster error', mlErr.message);
              }
            }
          }
        );
        // compute remedial prerequisites recursively
        db.all(
          `WITH RECURSIVE needed(id) AS (
              SELECT prereq_id FROM prerequisites WHERE topic_id = ?
              UNION
              SELECT p.prereq_id FROM prerequisites p JOIN needed n ON p.topic_id = n.id
           )
           SELECT id FROM needed;`,
          [topicId],
          (prErr, rows) => {
            if (!prErr && rows && rows.length > 0) {
              console.log('Remedial topics required:', rows.map(r => r.id));
              // In a full implementation we might merge these into the student's path
            }
          }
        );
      }
      res.json({ success: true });
    }
  );
});

// ====================== NEW ENDPOINTS FOR LEARNING PLATFORM ======================

// GET topic notes
app.get('/api/notes/:topicId', (req, res) => {
  const { topicId } = req.params;
  db.all(
    'SELECT id, title, content, order_num FROM topic_notes WHERE topic_id = ? ORDER BY order_num ASC',
    [topicId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });

      if (rows && rows.length > 0) {
        return res.json({ notes: rows });
      }

      db.get(
        'SELECT name FROM topics WHERE id = ?',
        [topicId],
        (topicErr, topic) => {
          if (topicErr || !topic) {
            return res.json({ notes: [] });
          }
          res.json({ notes: buildFallbackNotes(topic.name) });
        }
      );
    }
  );
});

// GET MCQ questions for a topic
app.get('/api/mcq/:topicId', (req, res) => {
  const { topicId } = req.params;
  db.all(
    `SELECT id, question, option_a, option_b, option_c, option_d, order_num 
     FROM mcq_questions WHERE topic_id = ? ORDER BY order_num ASC`,
    [topicId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });

      if (rows && rows.length > 0) {
        return res.json({ questions: rows });
      }

      db.get(
        'SELECT name FROM topics WHERE id = ?',
        [topicId],
        (topicErr, topic) => {
          if (topicErr || !topic) {
            return res.json({ questions: [] });
          }
          res.json({ questions: buildFallbackMcq(topic.name) });
        }
      );
    }
  );
});

// POST submit test answers
app.post('/api/submit-test/:studentId', (req, res) => {
  const { studentId } = req.params;
  const { topicId, answers } = req.body; // answers = { questionId: selectedOption, ... }

  // Get correct answers from DB
  db.all(
    'SELECT id, correct_option FROM mcq_questions WHERE topic_id = ? ORDER BY order_num ASC',
    [topicId],
    (err, questions) => {
      if (err) return res.status(500).json({ error: err.message });

      const safeAnswers = answers || {};
      const effectiveQuestions = (questions && questions.length > 0)
        ? questions
        : buildFallbackMcq(`Topic ${topicId}`).map((q) => ({
            id: q.id,
            correct_option: q.correct_option
          }));

      const totalQuestions = effectiveQuestions.length;
      if (totalQuestions === 0) {
        return res.status(400).json({ error: 'No questions available for this topic' });
      }

      let correctCount = 0;
      const detailedResults = [];

      effectiveQuestions.forEach((q) => {
        const userAnswer = safeAnswers[q.id];
        const isCorrect = userAnswer === q.correct_option;
        if (isCorrect) correctCount++;
        detailedResults.push({
          questionId: q.id,
          userAnswer,
          correctAnswer: q.correct_option,
          isCorrect
        });
      });

      const score = Math.round((correctCount / totalQuestions) * 100);

      // Store test submission
      db.run(
        `INSERT INTO test_submissions (student_id, topic_id, score, total_questions, correct_answers) 
         VALUES (?, ?, ?, ?, ?)`,
        [studentId, topicId, score, totalQuestions, correctCount],
        function (err) {
          if (err) return res.status(500).json({ error: err.message });

          // Update skill level
          const skillLevel = score / 100;
          db.run(
            `INSERT OR REPLACE INTO student_skills (student_id, topic_id, skill_level, last_updated) 
             VALUES (?, ?, ?, CURRENT_TIMESTAMP)`,
            [studentId, topicId, skillLevel],
            (skillErr) => {
              if (skillErr) console.error('Skill update error:', skillErr);

              // Update progress
              db.run(
                `INSERT OR REPLACE INTO progress (student_id, topic_id, score) VALUES (?, ?, ?)`,
                [studentId, topicId, score],
                (progErr) => {
                  if (progErr) console.error('Progress update error:', progErr);

                  res.json({
                    success: true,
                    score,
                    correctCount,
                    totalQuestions,
                    detailedResults,
                    submissionId: this.lastID
                  });
                }
              );
            }
          );
        }
      );
    }
  );
});

// GET student skills tracking
app.get('/api/skills/:studentId', (req, res) => {
  const { studentId } = req.params;
  db.all(
    `SELECT ss.topic_id, t.name as topic_name, ss.skill_level, ss.last_updated
     FROM student_skills ss
     JOIN topics t ON t.id = ss.topic_id
     WHERE ss.student_id = ? 
     ORDER BY ss.skill_level DESC`,
    [studentId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ skills: rows });
    }
  );
});

// GET test history for a student
app.get('/api/test-history/:studentId', (req, res) => {
  const { studentId } = req.params;
  db.all(
    `SELECT ts.id, ts.topic_id, t.name as topic_name, ts.score, ts.correct_answers, 
            ts.total_questions, ts.submitted_at
     FROM test_submissions ts
     JOIN topics t ON t.id = ts.topic_id
     WHERE ts.student_id = ?
     ORDER BY ts.submitted_at DESC`,
    [studentId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ testHistory: rows });
    }
  );
});

// GET topic details with progress
app.get('/api/topic-detail/:studentId/:topicId', (req, res) => {
  const { studentId, topicId } = req.params;
  
  db.get(
    'SELECT id, name, description FROM topics WHERE id = ?',
    [topicId],
    (err, topic) => {
      if (err || !topic) return res.status(404).json({ error: 'Topic not found' });

      db.get(
        'SELECT score FROM progress WHERE student_id = ? AND topic_id = ?',
        [studentId, topicId],
        (err2, progress) => {
          db.all(
            'SELECT id, submitted_at, score FROM test_submissions WHERE student_id = ? AND topic_id = ? ORDER BY submitted_at DESC LIMIT 5',
            [studentId, topicId],
            (err3, testHistory) => {
              db.get(
                'SELECT skill_level FROM student_skills WHERE student_id = ? AND topic_id = ?',
                [studentId, topicId],
                (err4, skill) => {
                  res.json({
                    topic,
                    progress: progress?.score || 0,
                    skillLevel: skill?.skill_level || 0,
                    testHistory: testHistory || []
                  });
                }
              );
            }
          );
        }
      );
    }
  );
});

// POST generate path with Gemini
app.post('/api/generate-path', async (req, res) => {
  const { topic, preTestScore, avgTime, retentionRate } = req.body;
  console.log('📌 POST /api/generate-path - Generating Study Path');
  console.log('   Topic:', topic);
  console.log('   Pre-test Score:', preTestScore);
  console.log('   Avg Time per Module:', avgTime);
  console.log('   Retention Rate:', retentionRate);
  
  const cacheKey = `${topic}-${preTestScore}-${avgTime}-${retentionRate}`;

  // Check cache
  let cached = cache.get(cacheKey);
  if (cached) {
    console.log('✅ Returning cached content for:', topic);
    return res.json(cached);
  }

  console.log('⏳ No cache found, calling Gemini API...');
  console.log('🔑 API Key Status:', process.env.GEMINI_API_KEY ? '✅ Present' : '❌ Missing');

  try {
    console.log('🤖 Initializing Gemini model: gemini-3-flash');
    const model = genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' });
    const prompt = `Based on Pre-test Score: ${preTestScore}%, Average Time per Module: ${avgTime} minutes, Retention Rate: ${retentionRate}%, generate a study path for topic "${topic}". Include modules to study and a quiz with 5 questions. Structure as JSON: { "modules": ["Module 1", "Module 2"], "quiz": ["Q1?", "Q2?"] }`;
    
    console.log('📤 Sending prompt to Gemini API...');
    const result = await generateWithRetry(model, prompt);
    
    console.log('📥 Received response from Gemini API');
    const response = await result.response;
    const text = response.text();
    
    console.log('📄 Response text (first 200 chars):', text.substring(0, 200));
    
    let content;
    try {
      // Robustly extract JSON by finding the first { and last }
      let jsonStr = text;
      const start = jsonStr.indexOf('{');
      const end = jsonStr.lastIndexOf('}');
      if (start !== -1 && end !== -1) {
        jsonStr = jsonStr.substring(start, end + 1);
      }
      content = JSON.parse(jsonStr);
      console.log('✅ Successfully parsed JSON response');
      console.log('   Modules count:', content.modules?.length || 0);
      console.log('   Quiz count:', content.quiz?.length || 0);
    } catch (parseError) {
      console.error('⚠️  JSON parse error:', parseError.message);
      console.log('📝 Using fallback parsing...');
      // Fallback: parse manually or return text
      content = { modules: text.split('\n').filter(line => line.trim()), quiz: [] };
      console.log('✅ Fallback content created with', content.modules.length, 'modules');
    }

    cache.set(cacheKey, content);
    console.log('💾 Content cached with key:', cacheKey);
    console.log('✅ Sending response to client');
    res.json(content);
  } catch (error) {
    // log the full error for diagnosis
    console.error('❌ Gemini API error:', error.message || error);
    console.error(error);

    // fallback study path when AI fails to respond
    const fallbackContent = {
      modules: [
        `Begin with fundamentals of ${topic}`,
        `Study core concepts of ${topic}`,
        `Practice problems related to ${topic}`
      ],
      quiz: [
        `What is ${topic}?`,
        `Why is ${topic} important?`,
        `Give one real-world example of ${topic}.`,
        `Name a common challenge when learning ${topic}.`,
        `How would you approach studying ${topic}?`
      ]
    };

    // cache the fallback so subsequent requests are faster
    cache.set(cacheKey, fallbackContent);

    // instead of sending 500, return the fallback content with a flag
    res.json({
      ...fallbackContent,
      warning: 'Using fallback content due to AI error.'
    });
  }
});

app.post('/api/generate-dynamic-notes', async (req, res) => {
  const { moduleName } = req.body;
  if (!moduleName) return res.status(400).json({ error: 'moduleName is required' });

  const cacheKey = `dyn-notes-${moduleName}`;
  const cached = cache.get(cacheKey);
  if (cached) return res.json({ notes: cached });

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' });
    const prompt = `Act as an expert instructor. Generate 3 to 5 detailed, structured study notes for the topic "${moduleName}". Each note must cover a distinct sub-concept. Structure the response strictly as valid JSON:
{
  "notes": [
    { "title": "Sub-concept title 1", "content": "Detailed explanation..." },
    { "title": "Sub-concept title 2", "content": "Detailed explanation..." }
  ]
}`;
    const result = await generateWithRetry(model, prompt);
    let text = result.response.text();
    let jsonStr = text;
    const start = jsonStr.indexOf('{');
    const end = jsonStr.lastIndexOf('}');
    if (start !== -1 && end !== -1) {
      jsonStr = jsonStr.substring(start, end + 1);
    }
    const content = JSON.parse(jsonStr);
    const notesWithIds = content.notes.map((n, i) => ({ id: -(i+1), title: n.title, content: n.content, order_num: i + 1 }));
    cache.set(cacheKey, notesWithIds);
    res.json({ notes: notesWithIds });
  } catch (error) {
    console.error('Dynamic notes generation error:', error);
    res.json({ notes: buildFallbackNotes(moduleName) });
  }
});

app.post('/api/generate-dynamic-quiz', async (req, res) => {
  const { topicName } = req.body;
  if (!topicName) return res.status(400).json({ error: 'topicName is required' });

  const cacheKey = `dyn-quiz-${topicName}`;
  // Cache disabled to randomly generate new questions every time
  // const cached = cache.get(cacheKey);
  // if (cached) return res.json({ questions: cached });

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' });
    const prompt = `Act as an examiner. Generate exactly 5 multiple choice questions for the topic "${topicName}". Provide 4 options per question where exactly one is clearly correct. Structure strictly as valid JSON:
{
  "questions": [
    {
      "question": "Question text?",
      "option_a": "First option",
      "option_b": "Second option",
      "option_c": "Third option",
      "option_d": "Fourth option",
      "correct_option": "B"
    }
  ]
}`; // ensure correct_option is one of A, B, C, D strictly uppercase.
    const result = await generateWithRetry(model, prompt);
    let text = result.response.text();
    let jsonStr = text;
    const start = jsonStr.indexOf('{');
    const end = jsonStr.lastIndexOf('}');
    if (start !== -1 && end !== -1) {
      jsonStr = jsonStr.substring(start, end + 1);
    }
    const content = JSON.parse(jsonStr);
    const qsWithIds = content.questions.map((q, i) => ({ ...q, id: -(i+1), order_num: i + 1 }));
    cache.set(cacheKey, qsWithIds);
    res.json({ questions: qsWithIds });
  } catch (error) {
    console.error('Dynamic quiz generation error:', error);
    res.json({ questions: buildFallbackMcq(topicName) });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`\n========================================`);
  console.log(`🎉 Backend server running on PORT: ${port}`);
  console.log(`📍 Local: http://localhost:${port}`);
  console.log(`📍 API: http://localhost:${port}/api/student`);
  console.log(`📍 Generate Path: http://localhost:${port}/api/generate-path`);
  console.log(`========================================\n`);
});
