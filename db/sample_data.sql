-- Sample data for AI/ML subjects

INSERT INTO topics (name, description) VALUES
('Introduction to ML', 'Fundamentals of Machine Learning - Types and concepts'),
('Linear Regression', 'Predicting continuous values using linear relationships'),
('Logistic Regression', 'Binary classification using logistic function'),
('Decision Trees', 'Tree-based decision making for classification and regression'),
('Clustering', 'Unsupervised grouping of similar data points'),
('K-Means', 'Partitioning data into k clusters'),
('Neural Networks', 'Deep learning with artificial neurons');

-- Prerequisites
INSERT INTO prerequisites (topic_id, prereq_id) VALUES
((SELECT id FROM topics WHERE name='Linear Regression'), (SELECT id FROM topics WHERE name='Introduction to ML')),
((SELECT id FROM topics WHERE name='Logistic Regression'), (SELECT id FROM topics WHERE name='Linear Regression')),
((SELECT id FROM topics WHERE name='Decision Trees'), (SELECT id FROM topics WHERE name='Introduction to ML')),
((SELECT id FROM topics WHERE name='K-Means'), (SELECT id FROM topics WHERE name='Clustering')),
((SELECT id FROM topics WHERE name='Neural Networks'), (SELECT id FROM topics WHERE name='Linear Regression'));

-- INTRODUCTION TO ML NOTES
INSERT INTO topic_notes (topic_id, title, content, order_num) VALUES
((SELECT id FROM topics WHERE name='Introduction to ML'), 
'What is Machine Learning?',
'Machine Learning is a subset of artificial intelligence that enables systems to learn and improve from experience without explicit programming. Rather than following pre-programmed rules, ML algorithms identify patterns in data and make intelligent decisions based on those patterns.

Key Insight: ML makes decisions based on data, not hardcoded rules.

Three main categories:
1. **Supervised Learning**: Learning from labeled examples (input-output pairs)
2. **Unsupervised Learning**: Finding patterns in unlabeled data
3. **Reinforcement Learning**: Learning through rewards and penalties

Think of it like teaching a child: supervised learning = teaching with examples and answers, unsupervised = letting them discover patterns themselves.',
1),

((SELECT id FROM topics WHERE name='Introduction to ML'), 
'Types of ML Problems',
'**Classification**: Predicting categories (Is this email spam? Yes/No)
- Binary: Two classes (spam/not spam)
- Multi-class: Multiple categories (is this animal a cat, dog, or bird?)

**Regression**: Predicting continuous values (What will the house price be?)

**Clustering**: Grouping similar items without labels (Group customers by behavior)

Real-world example: Your pathfinding system uses K-Means clustering to group students into learning profiles (Fast Track, Steady Pacer, Needs Reinforcement).',
2),

((SELECT id FROM topics WHERE name='Introduction to ML'), 
'The ML Workflow',
'1. **Data Collection**: Gather relevant data
2. **Data Preprocessing**: Clean, normalize, and prepare data
3. **Feature Engineering**: Select/create important features
4. **Model Selection**: Choose appropriate algorithm
5. **Training**: Learn patterns from training data
6. **Evaluation**: Test on unseen data
7. **Deployment**: Use model for real predictions
8. **Monitoring**: Check performance over time

Rule: Train on 70% data, test on 30% unseen data to avoid overfitting.',
3);

-- LINEAR REGRESSION NOTES
INSERT INTO topic_notes (topic_id, title, content, order_num) VALUES
((SELECT id FROM topics WHERE name='Linear Regression'), 
'Understanding Linear Regression',
'Linear Regression finds the best-fitting straight line through data points. It models the relationship between input (X) and output (Y) as:

**Y = mX + b**

Where:
- m = slope (how much Y changes when X increases)
- b = intercept (Y value when X = 0)

The algorithm minimizes the error (distance between predicted and actual values).

Real example: Predicting house price based on square footage. More area → higher price (linear relationship).',
1),

((SELECT id FROM topics WHERE name='Linear Regression'), 
'Cost Function and Optimization',
'The cost function measures how wrong our predictions are:

**Cost = (1/2n) × Σ(predicted - actual)²**

This is called Mean Squared Error (MSE). We use squared errors because:
- Penalizes large errors more heavily
- Always positive (squared)
- Differentiable (can use calculus to minimize)

**Optimization**: We use Gradient Descent to find the minimum:
- Start with random m and b
- Calculate steepness (gradient)
- Move slightly in the opposite direction
- Repeat until convergence (error stops decreasing)',
2),

((SELECT id FROM topics WHERE name='Linear Regression'), 
'When to Use Linear Regression',
'**Advantages:**
✓ Simple and interpretable (easy to explain)
✓ Fast to train
✓ Works well when relationship is truly linear
✓ Provides confidence intervals

**Disadvantages:**
✗ Assumes linear relationship (real data often nonlinear)
✗ Sensitive to outliers
✗ Cannot handle categorical features directly
✗ Poor performance on complex problems

**Use when:** Relationship appears roughly linear and interpretability matters.',
3);

-- LOGISTIC REGRESSION NOTES
INSERT INTO topic_notes (topic_id, title, content, order_num) VALUES
((SELECT id FROM topics WHERE name='Logistic Regression'), 
'Introduction to Logistic Regression',
'Logistic Regression solves classification problems (yes/no decisions). Unlike linear regression which outputs any number, it outputs probabilities between 0 and 1.

It uses the **logistic function** (S-curve):
- P(Y=1) = 1 / (1 + e^(-z))

Where z = mX + b (same as linear regression)

**Key difference from Linear Regression:**
- Linear: Predicts continuous value (price = $250,000)
- Logistic: Predicts probability (P(spam) = 0.85 = 85% chance)

If probability > 0.5 → Predict class 1 (Yes/Spam)
If probability ≤ 0.5 → Predict class 0 (No/Not Spam)',
1),

((SELECT id FROM topics WHERE name='Logistic Regression'), 
'Decision Boundary and Classification',
'The **decision boundary** is where the model decides between classes (at probability = 0.5).

For **linear decision boundary**: The boundary is a straight line (2D) or plane (3D)

**Cost Function for Classification:**
Uses log loss (cross-entropy):
**Cost = -[y × log(P) + (1-y) × log(1-P)]**

Why log loss?
- Heavily penalizes confident wrong predictions
- Rewards correct confident predictions
- Prevents overconfidence

**Interpretation:**
- If truly spam (y=1) but P=0.2 (low confidence): high cost
- If truly spam (y=1) and P=0.9 (high confidence): low cost',
2),

((SELECT id FROM topics WHERE name='Logistic Regression'), 
'Advantages and Limitations',
'**Advantages:**
✓ Interpretable probabilities
✓ Fast and efficient
✓ Works with linear separable data
✓ Outputs confidence scores

**Limitations:**
✗ Assumes linear decision boundary
✗ Poor if classes overlap significantly
✗ Sensitive to feature scaling
✗ Struggles with high-dimensional nonlinear problems

**When to use:**
- Binary classifications with relatively clear separation
- When interpretability is important
- As baseline before trying complex models',
3);

-- DECISION TREES NOTES
INSERT INTO topic_notes (topic_id, title, content, order_num) VALUES
((SELECT id FROM topics WHERE name='Decision Trees'), 
'What Are Decision Trees?',
'Decision Trees split data into subsets using simple yes/no rules, creating a tree-like model.

**Structure:**
- Root: Initial split criterion
- Branches: Decisions based on features
- Leaves: Final predictions

**Example:**
```
Is email length > 1000 words?
├─ YES: Is it from known sender?
│  ├─ YES: Not Spam ✓
│  └─ NO: Spam ✗
└─ NO: Not Spam ✓
```

**Why called tree?** The structure looks inverted (root at top, leaves at bottom).',
1),

((SELECT id FROM topics WHERE name='Decision Trees'), 
'How Trees Learn: Information Gain',
'Trees learn by selecting splits that best separate classes. They use **Information Gain**:

**Entropy** measures disorder:
H = -Σ(p_i × log(p_i))
- H = 0: Pure (all same class)
- H = 1: Maximum disorder (equal split)

**Information Gain** = Entropy_before - Entropy_after

At each split, choose the feature that maximizes information gain (most disorder reduction).

**Greedy Decision:** Trees make locally optimal decisions at each split, hoping for globally optimal tree.',
2),

((SELECT id FROM topics WHERE name='Decision Trees'), 
'Advantages and When to Use',
'**Advantages:**
✓ Highly interpretable (explains reasoning)
✓ Handles both numeric and categorical data
✓ No feature scaling needed
✓ Handles nonlinear relationships

**Disadvantages:**
✗ Prone to overfitting (memory trees)
✗ Unstable (small data changes → big tree changes)
✗ Biased toward high-cardinality features
✗ Slower than regression methods

**Solutions:**
- Limit tree depth
- Require minimum samples per leaf
- Prune unnecessary branches

**When to use:** Classification tasks where interpretability is crucial.',
3);

-- CLUSTERING NOTES
INSERT INTO topic_notes (topic_id, title, content, order_num) VALUES
((SELECT id FROM topics WHERE name='Clustering'), 
'Introduction to Clustering',
'Clustering groups similar items without labels (unsupervised learning).

**Key Questions:**
- What defines "similar"? → Distance metric
- How many clusters? → Usually user-specified
- How to decide if solution is good? → Silhouette score

**Common Distance Metrics:**
- Euclidean: √[(x1-x2)² + (y1-y2)²]  (straight line)
- Manhattan: |x1-x2| + |y1-y2|  (city blocks)
- Cosine: Angle between vectors

**Applications:**
- Customer segmentation (your learning profiles)
- Document grouping
- Gene clustering
- Image compression',
1),

((SELECT id FROM topics WHERE name='Clustering'), 
'Clustering vs Classification',
'**Classification (Supervised):**
- We have labeled examples
- Goal: Predict labels for new data
- Example: Email → Spam/Not Spam

**Clustering (Unsupervised):**
- No labels provided
- Goal: Discover natural groups
- Example: Group students by learning behavior (no predefined labels)

**Why Clustering?**
✓ Discover hidden patterns
✓ Reduce dimensionality
✓ Anomaly detection
✓ No need for expensive labeling',
2),

((SELECT id FROM topics WHERE name='Clustering'), 
'Challenges in Clustering',
'**Challenge 1: Determining k (number of clusters)**
- Too few k: Groups too broad, lose information
- Too many k: Overfitting, noisy clusters
- Solution: Elbow method, silhouette analysis

**Challenge 2: Feature scaling**
- Features with large ranges dominate distances
- Solution: Normalize features to [0,1] or standardize

**Challenge 3: Cluster shape**
- Some algorithms assume spherical clusters
- Real data may have non-convex shapes

**Challenge 4: Interpretability**
- Clusters may not have clear business meaning',
3);

-- K-MEANS NOTES
INSERT INTO topic_notes (topic_id, title, content, order_num) VALUES
((SELECT id FROM topics WHERE name='K-Means'), 
'K-Means Algorithm Deep Dive',
'K-Means iteratively refines cluster centers to minimize within-cluster distances.

**Steps:**
1. Initialize k centroids randomly (or smartly)
2. Assign each point to nearest centroid
3. Recalculate centroids as mean of assigned points
4. Repeat 2-3 until convergence

**Why K-Means?**
✓ Simple and fast O(nkd)
✓ Scales to large datasets
✓ Easy to implement and understand
✓ Ideal for educational purposes
✗ Assumes spherical equal-sized clusters
✗ Sensitive to initialization
✗ Found locally optimal solution',
1),

((SELECT id FROM topics WHERE name='K-Means'), 
'Your Learning Profile System',
'Your PathFinder uses K-Means with 3 clusters:

**Cluster 0: Fast Track Learner**
- Centroid: (90, 20, 90)
- High score, quick learning, high retention
- Path: Accelerated curriculum

**Cluster 1: Steady Pacer**
- Centroid: (70, 40, 70)
- Medium in all metrics
- Path: Standard curriculum

**Cluster 2: Needs Reinforcement**
- Centroid: (50, 60, 50)
- Low score, slow learning, struggles
- Path: Remedial support

**Why 3 clusters?** Educational psychology suggests ~3 learning types. Perfect for your viva explanation!',
2),

((SELECT id FROM topics WHERE name='K-Means'), 
'Time and Space Complexity',
'**Time Complexity: O(k × n × d × i)**
- k = number of clusters (3)
- n = number of students
- d = number of features (3)
- i = iterations until convergence (typically 10-20)

For single student: O(3 × 1 × 3 × ~15) = O(135) operations ≈ O(1) instant!

**Space Complexity: O(n × d + k × d)**
- n × d for all student features
- k × d for centroid storage

**Scalability:** Even with millions of students, K-Means remains fast and memory-efficient.',
3);

-- NEURAL NETWORKS NOTES
INSERT INTO topic_notes (topic_id, title, content, order_num) VALUES
((SELECT id FROM topics WHERE name='Neural Networks'), 
'Introduction to Neural Networks',
'Neural Networks mimic how biological brains work using interconnected artificial neurons.

**Structure:**
- Input layer: Features from data
- Hidden layers: Learn complex patterns
- Output layer: Final predictions

**Neuron (Perceptron):**
- Takes inputs with weights
- Applies activation function
- Outputs prediction

**Why Deep Learning?**
✓ Handles complex nonlinear relationships
✓ Automatic feature learning
✓ State-of-the-art performance
✗ Requires lots of data
✗ Computationally expensive
✗ Black box (hard to interpret)',
1),

((SELECT id FROM topics WHERE name='Neural Networks'), 
'Training Neural Networks',
'**Backpropagation:**
1. Forward pass: Calculate output and error
2. Backward pass: Propagate error through network
3. Update weights to reduce error
4. Repeat with next batch

**Activation Functions:**
- ReLU: max(0, x) - popular for hidden layers
- Sigmoid: 1/(1+e^-x) - for binary classification
- Softmax: For multi-class classification

**Gradient Descent variants:**
- Batch: Update after seeing all data
- Stochastic: Update after each sample (noisy but faster)
- Mini-batch: Update after small batches (best practice)',
2),

((SELECT id FROM topics WHERE name='Neural Networks'), 
'When and How to Use',
'**When to use Neural Networks:**
✓ Large datasets (millions of samples)
✓ Complex patterns (images, text)
✓ State-of-the-art accuracy needed
✗ Small data: Overfitting risk
✗ Need interpretability: Too complex to explain

**Practical Tips:**
- Start simple (fewer layers)
- Use pre-trained models (transfer learning)
- Monitor loss curves for overfitting
- Normalize inputs
- Use validation set for tuning

**Your Project:** Neural Networks could enhance personalization, but K-Means simpler for viva!',
3);

-- MCQ QUESTIONS FOR INTRODUCTION TO ML
INSERT INTO mcq_questions (topic_id, question, option_a, option_b, option_c, option_d, correct_option, explanation, order_num) VALUES
((SELECT id FROM topics WHERE name='Introduction to ML'),
'Which type of learning learns from labeled examples?',
'Unsupervised Learning',
'Supervised Learning',
'Reinforcement Learning',
'Transfer Learning',
'B',
'Supervised learning uses labeled input-output pairs to learn patterns. The term "supervised" refers to having a supervising signal (the correct answer) for each example.',
1),

((SELECT id FROM topics WHERE name='Introduction to ML'),
'What is Machine Learning?',
'Programming with explicit rules',
'Teaching computers to learn from data without explicit programming',
'Just using statistics',
'Copying human behavior',
'B',
'Machine Learning enables systems to learn and improve from experience without being explicitly programmed for every scenario.',
2),

((SELECT id FROM topics WHERE name='Introduction to ML'),
'What is the goal of clustering?',
'To predict specific values',
'To classify items into known categories',
'To group similar items without predefined labels',
'To explain individual decisions',
'C',
'Clustering is an unsupervised task that discovers natural groupings in unlabeled data, like your student profile grouping system.',
3),

((SELECT id FROM topics WHERE name='Introduction to ML'),
'Which of these is a regression problem?',
'Is this email spam?',
'Predicting house price given size',
'Classifying images of cats vs dogs',
'Grouping customers by buying behavior',
'B',
'Regression predicts continuous numerical values, while classification predicts categories. House price is a continuous value.',
4),

((SELECT id FROM topics WHERE name='Introduction to ML'),
'In the ML workflow, what comes after model training?',
'Data collection',
'Feature engineering',
'Model evaluation',
'Deployment',
'C',
'After training on data, you evaluate the model performance on unseen test data to check if it generalizes well.',
5);

-- MCQ QUESTIONS FOR LINEAR REGRESSION
INSERT INTO mcq_questions (topic_id, question, option_a, option_b, option_c, option_d, correct_option, explanation, order_num) VALUES
((SELECT id FROM topics WHERE name='Linear Regression'),
'In Y = mX + b, what does m represent?',
'Y-intercept',
'Slope (rate of change)',
'Error term',
'Number of features',
'B',
'The slope m determines how much Y changes when X increases by 1 unit.',
1),

((SELECT id FROM topics WHERE name='Linear Regression'),
'What is the purpose of the cost function in linear regression?',
'To train the model faster',
'To measure how wrong our predictions are',
'To normalize the data',
'To select features',
'B',
'The cost function quantifies error, guiding the optimization algorithm to find better parameters.',
2),

((SELECT id FROM topics WHERE name='Linear Regression'),
'Which cost function is commonly used in linear regression?',
'Log Loss',
'Mean Squared Error (MSE)',
'Hinge Loss',
'Cross Entropy',
'B',
'MSE is standard for regression. It squares errors to penalize large mistakes heavily.',
3),

((SELECT id FROM topics WHERE name='Linear Regression'),
'What does Gradient Descent do?',
'Scales features to [0,1]',
'Finds minimum of cost function iteratively',
'Splits data into train/test',
'Removes outliers',
'B',
'Gradient Descent calculates the steepness of the cost function and moves toward the minimum.',
4),

((SELECT id FROM topics WHERE name='Linear Regression'),
'When is linear regression NOT appropriate?',
'When data shows nonlinear patterns',
'When relationship is linear',
'When we need to explain the model',
'When dataset is small',
'A',
'Linear regression assumes a linear relationship. Nonlinear data requires more complex models.',
5);

-- MCQ QUESTIONS FOR LOGISTIC REGRESSION
INSERT INTO mcq_questions (topic_id, question, option_a, option_b, option_c, option_d, correct_option, explanation, order_num) VALUES
((SELECT id FROM topics WHERE name='Logistic Regression'),
'What does logistic regression output?',
'Continuous values',
'Probabilities between 0 and 1',
'Class labels only',
'Decision boundaries',
'B',
'Logistic regression outputs probabilities, which are converted to class labels using a threshold (usually 0.5).',
1),

((SELECT id FROM topics WHERE name='Logistic Regression'),
'What is the logistic function?',
'f(x) = x²',
'f(x) = 1/(1+e^(-x))',
'f(x) = ln(x)',
'f(x) = sin(x)',
'B',
'The logistic (sigmoid) function is an S-curve that maps any input to output between 0 and 1.',
2),

((SELECT id FROM topics WHERE name='Logistic Regression'),
'Where is the decision boundary in logistic regression?',
'Where probability equals the mean',
'At probability = 0.5',
'At the maximum value',
'Randomly placed',
'B',
'By default, if P(class1) ≥ 0.5, predict class 1; otherwise predict class 0.',
3),

((SELECT id FROM topics WHERE name='Logistic Regression'),
'Which loss function is used for logistic regression?',
'Mean Squared Error',
'Log Loss / Cross Entropy',
'Hinge Loss',
'Mean Absolute Error',
'B',
'Log loss measures classification error and heavily penalizes wrong confident predictions.',
4),

((SELECT id FROM topics WHERE name='Logistic Regression'),
'What is a key advantage of logistic regression?',
'Handles nonlinear relationships perfectly',
'Outputs interpretable probabilities',
'Requires no feature scaling',
'Works with arbitrary cluster shapes',
'B',
'Logistic regression provides probability scores that are easy to interpret and explain to stakeholders.',
5);

-- MCQ QUESTIONS FOR DECISION TREES
INSERT INTO mcq_questions (topic_id, question, option_a, option_b, option_c, option_d, correct_option, explanation, order_num) VALUES
((SELECT id FROM topics WHERE name='Decision Trees'),
'What is the structure of a decision tree?',
'Linear equations chained together',
'Recursive if-then-else rules in tree form',
'Neural network layers',
'Matrix of coefficients',
'B',
'Decision trees split data using nested conditions, creating a branching structure.',
1),

((SELECT id FROM topics WHERE name='Decision Trees'),
'What does a leaf node represent?',
'A decision point (split)',
'A final prediction/classification',
'Input data',
'Feature importance',
'B',
'Leaf nodes contain the final prediction reached by following splits from root to leaf.',
2),

((SELECT id FROM topics WHERE name='Decision Trees'),
'What metric is used to choose splits in decision trees?',
'Mean Squared Error',
'Information Gain / Entropy reduction',
'Correlation coefficient',
'Variance',
'B',
'Decision trees greedily choose splits that maximize information gain (disorder reduction).',
3),

((SELECT id FROM topics WHERE name='Decision Trees'),
'What is entropy in information theory?',
'Energy required to run algorithm',
'Disorder/uncertainty measure',
'How fast algorithm runs',
'Data quality metric',
'B',
'Entropy H = -Σ(p_i × log(p_i)). High entropy = mixed classes, Low entropy = pure classes.',
4),

((SELECT id FROM topics WHERE name='Decision Trees'),
'What is a major drawback of decision trees?',
'Too slow to train',
'Highly prone to overfitting',
'Cannot handle mixed data types',
'Output only probabilities',
'B',
'Trees memorize training data easily. Solutions: limit depth, require min samples, prune branches.',
5);

-- MCQ QUESTIONS FOR CLUSTERING
INSERT INTO mcq_questions (topic_id, question, option_a, option_b, option_c, option_d, correct_option, explanation, order_num) VALUES
((SELECT id FROM topics WHERE name='Clustering'),
'What type of learning problem is clustering?',
'Supervised learning',
'Unsupervised learning',
'Reinforcement learning',
'Semi-supervised learning',
'B',
'Clustering works with unlabeled data to discover natural groupings.',
1),

((SELECT id FROM topics WHERE name='Clustering'),
'What defines "similar" items in clustering?',
'The algorithm randomly decides',
'Distance between items in feature space',
'Temporal proximity',
'Alphabetical order',
'B',
'Similarity is typically measured using distance metrics like Euclidean or Manhattan distance.',
2),

((SELECT id FROM topics WHERE name='Clustering'),
'Your system groups students into profiles. What is this?',
'Classification',
'Clustering',
'Regression',
'Reinforcement learning',
'B',
'Grouping students without predefined labels is clustering. No student had a pre-assigned profile.',
3),

((SELECT id FROM topics WHERE name='Clustering'),
'What is a key challenge in clustering?',
'Data must be labeled',
'Choosing the number of clusters (k)',
'Linear relationships required',
'Requires GPU',
'B',
'Determining optimal k is non-trivial. Too few k loses information, too many causes noise.',
4),

((SELECT id FROM topics WHERE name='Clustering'),
'Which distance metric measures "city block" distance?',
'Euclidean distance',
'Cosine distance',
'Manhattan distance',
'Hamming distance',
'C',
'Manhattan distance = |x1-x2| + |y1-y2|, like moving in grid streets (city blocks).',
5);

-- MCQ QUESTIONS FOR K-MEANS
INSERT INTO mcq_questions (topic_id, question, option_a, option_b, option_c, option_d, correct_option, explanation, order_num) VALUES
((SELECT id FROM topics WHERE name='K-Means'),
'What does K-Means iteratively optimize?',
'Decision boundaries',
'Centroid positions to minimize within-cluster distance',
'Feature weights',
'Cluster probability',
'B',
'K-Means repeatedly updates centroids to minimize total distance from points to nearest centroid.',
1),

((SELECT id FROM topics WHERE name='K-Means'),
'How many learning profiles are used in PathFinder?',
'2 profiles',
'3 profiles',
'5 profiles',
'Based on class size',
'B',
'Fast Track Learner, Steady Pacer, and Needs Reinforcement - matching educational psychology.',
2),

((SELECT id FROM topics WHERE name='K-Means'),
'What is the time complexity of K-Means for one student?',
'O(n²)',
'O(k × d × i) = effectively O(1) for single student',
'O(n × d²)',
'O(2^n)',
'B',
'For a single student: k=3, d=3 features, i~15 iterations → ~135 operations (constant time).',
3),

((SELECT id FROM topics WHERE name='K-Means'),
'What are the 3 features used in the student clustering?',
'Age, Grade, Attendance',
'Test score, Learning speed, Retention rate',
'Income, Location, Interest',
'Height, Weight, IQ',
'B',
'Pretest score, Average time per module, and Retention rate define learning characteristics.',
4),

((SELECT id FROM topics WHERE name='K-Means'),
'What initializes the K-Means centroids in PathFinder?',
'Random data points',
'Domain knowledge based on ideal student profiles',
'Previous iteration results',
'Student feature averages',
'B',
'Centroids are initialized based on domain expertise: (90,20,90), (70,40,70), (50,60,50).',
5);

-- MCQ QUESTIONS FOR NEURAL NETWORKS
INSERT INTO mcq_questions (topic_id, question, option_a, option_b, option_c, option_d, correct_option, explanation, order_num) VALUES
((SELECT id FROM topics WHERE name='Neural Networks'),
'What does a neural network neuron do?',
'Stores data',
'Takes inputs with weights, applies activation function, outputs prediction',
'Deletes unnecessary data',
'Encrypts information',
'B',
'A neuron processes inputs via weighted sum and an activation function, mimicking biological neurons.',
1),

((SELECT id FROM topics WHERE name='Neural Networks'),
'What is backpropagation?',
'Moving data backward through network',
'Algorithm to update weights using error gradient',
'Removing unused neurons',
'Reversing the prediction',
'B',
'Backpropagation efficiently computes gradients and updates weights to reduce error.',
2),

((SELECT id FROM topics WHERE name='Neural Networks'),
'Which activation function is most popular for hidden layers?',
'Sigmoid',
'Tanh',
'ReLU (Rectified Linear Unit)',
'Step function',
'C',
'ReLU (max(0,x)) is computationally efficient and helps networks learn complex patterns.',
3),

((SELECT id FROM topics WHERE name='Neural Networks'),
'What is a major requirement for neural networks?',
'Data must be categorical',
'Large amounts of training data',
'Linear relationships',
'Small feature space',
'B',
'Neural networks need lots of data to learn complex patterns without overfitting.',
4),

((SELECT id FROM topics WHERE name='Neural Networks'),
'When should you use neural networks?',
'Always, they are the best',
'For small datasets',
'When you have large data and complex patterns (images, text)',
'When interpretability is critical',
'C',
'Neural networks excel with big data and complex patterns but are overkill for simple problems.',
5);

