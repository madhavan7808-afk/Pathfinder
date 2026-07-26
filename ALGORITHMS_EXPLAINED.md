# PathFinder - Algorithms Explained
## Complete Technical Documentation for Viva

---

## 1. K-MEANS CLUSTERING (AIML - Unsupervised Learning)

### The Problem It Solves
**Students lack clear categorization into learning profiles.** We need a way to classify students into learning types WITHOUT pre-labeled training data.

### Why K-Means? (Unsupervised Learning)
- **No labels available**: We don't have "fast learner" or "slow learner" tags for historical students
- **Discovers natural patterns**: Algorithm groups similar students automatically
- **Scalable**: Time O(k·n·d·i) works even with millions of students
- **Simple & explainable**: Easy to understand for viva demonstration
- **Real-world**: Mirrors how actual adaptive platforms work

### How It Works

```
Step 1: Start with k=3 random centroids
        [80, 25, 80]   <- Center of "fast learners"
        [65, 40, 65]   <- Center of "average learners"
        [45, 60, 45]   <- Center of "struggling learners"

Step 2: Assign each student to nearest centroid
        Student A (85, 20, 88) → Closest to [80,25,80] → Cluster 0
        Student B (70, 45, 70) → Closest to [65,40,65] → Cluster 1
        Student C (48, 58, 52) → Closest to [45,60,45] → Cluster 2

Step 3: Recalculate centroids as mean of assigned points
        New centroid 0 = (85+82+84+...) / count = [83, 22, 87]
        New centroid 1 = (70+68+72+...) / count = [66, 42, 68]
        New centroid 2 = (48+50+45+...) / count = [47, 59, 48]

Step 4: Repeat steps 2-3 until centroids stop moving (convergence)

Result: 3 student clusters that naturally separate into learning types
```

### Features Used (3-dimensional space)
```
Feature 1: pretest_score (0-100)
  └─ What: Baseline knowledge assessment
  └─ Range: 0 (no knowledge) to 100 (complete mastery)
  └─ Impact: Higher score = stronger foundation

Feature 2: average_time_per_module (minutes)
  └─ What: How long student spends per topic
  └─ Range: 0 to 300 minutes
  └─ Impact: Lower time = faster learner, Higher time = slower pace

Feature 3: retention_rate (0-100%)
  └─ What: Percentage of material student remembers
  └─ Range: 0 (forgets everything) to 100 (perfect retention)
  └─ Impact: Higher rate = strong memory, Lower rate = weak retention
```

### The Three Clusters (Output)

**Cluster 0: Fast Track Learner**
- Profile: pretest>80, time<30min, retention>80%
- Characteristics: Quick to understand, strong foundation, remembers well
- Path: Accelerated, advanced topics, challenging problems
- Support: Project-based, peer teaching, extensions

**Cluster 1: Steady Pacer**
- Profile: pretest=60-80, time=30-50min, retention=60-80%
- Characteristics: Consistent pace, moderate understanding, reasonable memory
- Path: Standard curriculum, balanced approach, regular practice
- Support: Homework, discussions, supplementary examples

**Cluster 2: Needs Foundational Reinforcement**
- Profile: pretest<60, time>50min, retention<60%
- Characteristics: Needs foundational help, slower pace, memory struggles
- Path: Slower pace, prerequisites emphasized, scaffolding
- Support: Extra tutoring, simpler examples, repetition, mnemonics

### Complexity Analysis

**Time Complexity:** O(k × n × d × i)
```
k = number of clusters = 3 (FIXED)
n = number of students
d = number of features = 3 (FIXED)
i = number of iterations (usually converges in 10-20 iterations)

For single student: O(3 × 1 × 3 × i) = O(i) ≈ O(1) very fast!
For 1000 students: O(3 × 1000 × 3 × 10) = O(90,000) operations = milliseconds
```

**Space Complexity:** O(n × d + k × d)
```
n × d = feature matrix storage
k × d = centroid storage
Total: O(1000 × 3 + 3 × 3) = O(3009) = negligible
```

### Distance Calculation (Euclidean)
```
Given feature vector: [pretest, time, retention]
Given centroids: C0, C1, C2

Distance = √[(x1-c1)² + (x2-c2)² + (x3-c3)²]

Example:
Student: [85, 20, 88]
Distance to C0[80,25,80] = √[(85-80)² + (20-25)² + (88-80)²]
                         = √[25 + 25 + 64]
                         = √114 ≈ 10.7

Distance to C1[65,40,65] = √[(85-65)² + (20-40)² + (88-65)²]
                         = √[400 + 400 + 529]
                         = √1329 ≈ 36.5

Distance to C2[45,60,45] = √[(85-45)² + (20-60)² + (88-45)²]
                         = √[1600 + 1600 + 1849]
                         = √5049 ≈ 71.1

→ Nearest: C0 distance 10.7 → CLASSIFY AS "Fast Track Learner"
```

### Why Unsupervised (Not Supervised)?

| Aspect | Supervised | Unsupervised (K-Means) |
|--------|-----------|------------------------|
| **Labeled Data** | Required | NOT needed |
| **Training** | Learn from examples | Discover patterns |
| **In Practice** | We DON'T have labels | We have features only |
| **Example** | "John is fast learner" + features | Only features, no labels |
| **K-Means Fit** | Can't use (no labels) | PERFECT FIT (discovers types) |
| **Advantage** | Accurate if labels exist | Works WITHOUT labels ✓ |

---

## 2. TOPOLOGICAL SORT (DAA - Graph Theory & Algorithms)

### The Problem It Solves
**Curriculum has complex prerequisites.** We need to order topics so that NO topic is attempted before its prerequisites are satisfied.

### Graph Representation (DAG)
```
Nodes = Topics
Edges = Prerequisites (directed edge A→B means A is prerequisite of B)

Example:
┌──────────────────────┐
│ Intro to ML (no deps)│
└──────┬──────────────┘
       │
       ├──→ Linear Algebra ─────┐
       │                        ├──→ Linear Regression
       └──→ Statistics ─────────┴──→ K-Means
       │
       └──→ Clustering

Every edge is directed (prerequisite direction)
No cycles (can't have circular dependencies)
→ This is a DAG (Directed Acyclic Graph)
```

### Algorithm: Topological Sort Using DFS (via Recursive SQL)

**Concept:**
1. Start with topics that have NO prerequisites (depth 0)
2. Recursively find topics whose ALL prerequisites are in the result (depth+1)
3. Order by depth (shallower = foundational, deeper = advanced)

**Pseudocode:**
```
FUNCTION topological_sort(graph):
  RESULT = []
  
  // Base case: topics with no prerequisites
  base_topics = topics WHERE no prerequisites exist
  Result += (base_topics, depth=0)
  
  // Recursive case: topics whose all prerequisites are satisfied
  FOR each topic in result:
    following_topics = topics THAT depend on this topic
    Result += (following_topics, depth + 1)
    
    Repeat until no new topics found
    
  ORDER Result BY depth
  RETURN Result
```

**Implementation in SQL (Recursive CTE):**
```sql
WITH RECURSIVE order_cte(id, name, depth) AS (
  -- BASE: Topics with NO prerequisites (foundational)
  SELECT t.id, t.name, 0 as depth
  FROM topics t
  WHERE NOT EXISTS (
    SELECT 1 FROM prerequisites p WHERE p.topic_id = t.id
  )
  
  UNION ALL
  
  -- RECURSIVE: Topics whose prerequisites are already ordered
  SELECT t2.id, t2.name, order_cte.depth + 1
  FROM topics t2
  JOIN prerequisites p ON p.topic_id = t2.id
  JOIN order_cte ON p.prereq_id = order_cte.id
)
SELECT id, name FROM order_cte ORDER BY depth, id;
```

### Example Execution

**Input:** Topic dependency graph
```
Linear Regression depends on: Intro ML, Linear Algebra, Statistics
Logistic Regression depends on: Linear Regression, Statistics
Neural Networks depends on: Linear Algebra, Logistic Regression
```

**Execution:**
```
Iteration 1 (depth=0):
  Find topics with NO prerequisites
  → Intro ML (no deps)
  → Linear Algebra (no deps)
  → Statistics (no deps)

Iteration 2 (depth=1):
  Find topics whose ALL prerequisites are at depth 0
  CHECK: Linear Regression
    - Needs: Intro ML ✓ (depth 0)
    - Needs: Linear Algebra ✓ (depth 0)
    - Needs: Statistics ✓ (depth 0)
    → All satisfied! Add to depth 1
  
  CHECK: Logistic Regression
    - Needs: Linear Regression ✗ (not added yet)
    - Needs: Statistics ✓ (depth 0)
    → NOT all satisfied! Skip

Iteration 3 (depth=2):
  CHECK: Logistic Regression
    - Needs: Linear Regression ✓ (depth 1)
    - Needs: Statistics ✓ (depth 0)
    → All satisfied! Add to depth 2
  
  CHECK: Neural Networks
    - Needs: Linear Algebra ✓ (depth 0)
    - Needs: Logistic Regression ✓ (depth 2)
    → All satisfied! Add to depth 2

FINAL ORDER (sorted by depth):
  depth 0: Intro ML, Linear Algebra, Statistics
  depth 1: Linear Regression
  depth 2: Logistic Regression, Neural Networks
```

### Complexity Analysis

**Time Complexity: O(V + E)**
```
V = number of vertices (topics)
E = number of edges (prerequisite relationships)

Why linear?
- Each vertex visited exactly once
- Each edge traversed exactly once
- Total operations: O(V) + O(E) = O(V + E)

Example:
  10 topics + 15 prerequisite edges
  = O(10 + 15) = O(25) super fast!

  1000 topics + 2000 edges
  = O(1000 + 2000) = O(3000) milliseconds
```

**Space Complexity: O(V + E)**
```
Adjacency list: O(V + E)
Recursion stack: O(V) in worst case (chain)
Total: O(V + E)

This is OPTIMAL - can't do better!
```

### Why Topological Sort?

| Goal | Alternative | Topological Sort |
|------|-------------|-----------------|
| **Respect all dependencies** | Manual ordering | Automatic ✓ |
| **Efficiency** | O(V³) bubble sort | O(V+E) ✓ |
| **Handles arbitrary graphs** | Works only for chains | Works for any DAG ✓ |
| **Viva explanation** | Complex | Simple & elegant ✓ |

---

## 3. RECURSIVE PREREQUISITE TRAVERSAL (Transitive Closure)

### The Problem
**When a student struggles, we need ALL prerequisites (direct + indirect).**
Example: If "Neural Networks" is hard, maybe "Intro ML" is missing too (indirect dependency).

### Algorithm: Depth-First Search (via Recursive SQL)

```sql
WITH RECURSIVE needed(id) AS (
  -- Direct prerequisites
  SELECT prereq_id 
  FROM prerequisites 
  WHERE topic_id = ? /* e.g., Neural Networks */
  
  UNION
  
  -- Indirect prerequisites (recursive step)
  SELECT p.prereq_id 
  FROM prerequisites p
  JOIN needed n ON p.topic_id = n.id
)
SELECT id FROM needed;
```

### Example: Finding All Prerequisites of "Neural Networks"

```
Neural Networks
├─ Direct: Linear Algebra (level 1)
│   └─ No prerequisites
└─ Direct: Logistic Regression (level 1)
    └─ Prerequisites: Linear Regression, Statistics
        └─ Linear Regression prerequisites: Intro ML, Linear Algebra, Statistics

RESULT (all direct + indirect):
  1. Linear Algebra
  2. Logistic Regression
  3. Linear Regression
  4. Statistics
  5. Intro ML

If student fails Neural Networks, check ALL 5 topics for gaps!
```

### Complexity Analysis

**Time: O(V + E)** - Graph traversal (DFS)
**Space: O(V)** - Recursion depth at most V

---

## 4. DYNAMIC RE-EVALUATION (Integration of All Three)

### Flow When Student Scores < 50%

```
┌─ Student takes quiz on "Linear Regression"
├─ Score: 35% (below 50%)
│
├─ TRIGGER: Dynamic Re-Evaluation
│  ├─ Step 1: RE-RUN K-MEANS CLUSTERING
│  │  └─ Use original features (pretest, time, retention)
│  │  └─ Is student still in same cluster? If not, update
│  │  └─ Time: O(k·d) = O(9) operations
│  │
│  ├─ Step 2: FIND REMEDIAL PREREQUISITES
│  │  ├─ Query: SELECT all prerequisites of "Linear Regression"
│  │  ├─ Result: {Intro ML, Linear Algebra, Statistics}
│  │  └─ Time: O(V + E) recursive traversal
│  │
│  ├─ Step 3: INJECT INTO CURRICULUM
│  │  ├─ Mark prerequisites as "needed"
│  │  └─ Next load shows updated path
│  │  └─ Frontend dynamically refreshes
│  │
│  └─ Step 4: REGENERATE STUDY PATH
│     ├─ Run topological sort on updated topics
│     ├─ New path = original + remedial topics
│     └─ Time: O(V + E)
│
└─ Result: Student gets adaptive, personalized path!
```

### Pseudocode
```javascript
FUNCTION onQuizScore(studentId, score):
  IF score < 50%:
    // Step 1: Re-clustering
    student = GET student features FROM database
    new_cluster = K_MEANS_CLUSTER(student)
    UPDATE student.cluster = new_cluster
    
    // Step 2: Find remedial topics
    remedial = GET_ALL_PREREQUISITES(failed_topic)
    
    // Step 3: Inject and regenerate
    FOR each topic in remedial:
      ADD topic to student's curriculum
    
    // Step 4: New path
    new_path = TOPOLOGICAL_SORT(all topics)
    RETURN new_path to frontend
  
  RETURN success
```

---

## Summary Table: Algorithms & Complexity

| Algorithm | Type | Complexity | Purpose |
|-----------|------|-----------|---------|
| **K-Means** | ML/Clustering | O(k·n·d·i) | Classify students |
| **Topological Sort** | DAA/Graph | O(V+E) | Order topics |
| **DFS (Prerequisite)** | DAA/Graph | O(V+E) | Find all deps |
| **Dynamic Re-eval** | Integration | O(V+E) | Adapt path |

---

## Viva Key Takeaways

1. **K-Means is UNSUPERVISED**: No labeled data needed ✓
2. **Topological Sort is OPTIMAL**: O(V+E) is best possible ✓
3. **Recursive SQL implements DFS**: Elegant SQL solution ✓
4. **Dynamic updates work**: Re-evaluate in real-time ✓
5. **Full integration**: ML + DAA + DBMS together ✓

---

## Running the Project

All algorithms work together:
1. Student submits profile → K-Means classifies (Python)
2. Backend generates path → Topological Sort (SQL)
3. Student takes quiz → Re-evaluation logic (all three)
4. Frontend updates → Dynamic intelligence shown

See README.md for setup instructions.
