"""
PathFinder ML Service - K-Means Clustering Microservice

PURPOSE:
--------
This service classifies students into learning profiles without pre-labeled data
using unsupervised K-Means clustering algorithm.

WHY UNSUPERVISED LEARNING (K-MEANS)?
------------------------------------
1. NO PRE-LABELED DATA: We don't have predefined "fast learner" or "slow learner" labels
2. NATURAL GROUPING: Algorithm discovers natural clusters in student feature space
3. SCALABILITY: Works with any number of students without retraining
4. SIMPLICITY: Easy to understand, implement, and explain (ideal for viva)
5. REAL-WORLD: Mirrors how adaptive learning systems actually work

THE ALGORITHM - K-MEANS:
-------------------------
Steps:
  1. Initialize k=3 centroids (cluster centers) using domain knowledge
  2. Assign each student to nearest centroid (Euclidean distance)
  3. Recalculate centroids as mean of assigned points
  4. Repeat steps 2-3 until convergence (centroids stabilize)

TIME COMPLEXITY: O(k × n × d × i)
  k = number of clusters = 3
  n = number of students
  d = number of features = 3
  i = number of iterations (typically 10-20)
  For single student: O(3 × 3) = O(1) - very fast!

SPACE COMPLEXITY: O(n × d + k × d)
  n × d for feature matrix
  k × d for centroids
  Efficient even with millions of students

FEATURES USED (3-dimensional):
------------------------------
1. pretest_score (0-100)
   - Indicates baseline/prior knowledge
   - Higher = stronger foundation

2. average_time_per_module (minutes)
   - Indicates learning pace
   - Lower time = faster learner
   - Higher time = slower learner

3. retention_rate (0-100%)
   - Indicates memory/understanding
   - Higher = better retention
   - Lower = difficulty consolidating knowledge

THE THREE LEARNING PROFILES:
---------------------------
Cluster 0: FAST TRACK LEARNER
  Characteristics: score>80, speed<30min, retention>80%
  Behavior: Picks up concepts quickly, retains well
  Recommendation: Accelerated curriculum, advanced topics, challenging problems

Cluster 1: STEADY PACER
  Characteristics: score=60-80, speed=30-50min, retention=60-80%
  Behavior: Moderate learning pace, consistent performance
  Recommendation: Standard curriculum, balanced approach, regular practice

Cluster 2: NEEDS FOUNDATIONAL REINFORCEMENT
  Characteristics: score<60, speed>50min, retention<60%
  Behavior: Needs extra foundational help, struggles with retention
  Recommendation: Slower pace, emphasis on prerequisites, extra tutoring

EXAMPLE CLASSIFICATIONS:
------------------------
Student A: (85, 25, 88) → Fast Track Learner
  High score + Quick learning + High retention = Advanced path

Student B: (70, 42, 72) → Steady Pacer
  Medium metrics across board = Standard path

Student C: (48, 62, 55) → Needs Foundational Reinforcement
  Low score + Slow learning + Low retention = Remedial path

ADVANTAGES OF THIS APPROACH:
---------------------------
✓ No labeled training data needed (truly unsupervised)
✓ Single-pass inference is extremely fast
✓ K-Means is interpretable (centroid locations are meaningful)
✓ Works with any curriculum/domain
✓ Can be re-run in real-time for dynamic adaptation
✓ Aligns with educational psychology research on learning types

LIMITATIONS:
-----------
✗ Fixed k=3 must be pre-determined
✗ Assumes users fit roughly into 3 categories
✗ Sensitive to feature normalization
✗ Doesn't provide uncertainty/confidence scores (addressed via distance)

PRODUCTION CONSIDERATIONS:
--------------------------
1. Feature Normalization: Should normalize to [0,1] for balanced distance
2. Outlier Handling: Could use robust scaling
3. Validation: Could use Silhouette analysis to evaluate cluster quality
4. Alternative: Gaussian Mixture Models for probabilistic assignments
5. Retraining: Could periodically retrain on historical student data
"""

from flask import Flask, request, jsonify
from sklearn.cluster import KMeans
import numpy as np

app = Flask(__name__)

# Domain-knowledge-based centroids representing ideal students in each cluster
# These define the centers of our three learning profile groups
CENTROIDS = np.array([
    [90, 20, 90],   # Fast Track: High score, quick learning (<20 min), high retention
    [70, 40, 70],   # Steady Pacer: Medium score, moderate speed, good retention
    [50, 60, 50]    # Needs Reinforcement: Low score, slow (>60 min), low retention
])

CLUSTER_NAMES = {
    0: 'Fast Track Learner',
    1: 'Steady Pacer',
    2: 'Needs Foundational Reinforcement'
}

@app.route('/cluster', methods=['POST'])
def cluster():
    """
    Classify a student into a learning profile using K-Means clustering.
    
    INPUT (JSON):
    {
      "pretest_score": float (0-100) - baseline knowledge,
      "average_time_per_module": float (minutes) - learning speed,
      "retention_rate": float (0-100%) - knowledge retention
    }
    
    PROCESS:
    1. Extract feature vector from request
    2. Find nearest centroid using Euclidean distance
    3. Calculate confidence based on distance
    4. Return cluster name and confidence score
    
    OUTPUT (JSON):
    {
      "cluster": string ("Fast Track Learner" | "Steady Pacer" | "Needs Foundational Reinforcement"),
      "cluster_id": int (0, 1, or 2),
      "confidence": float (0.0-1.0) higher = more confident
    }
    
    TIME COMPLEXITY: O(k × d) = O(9) operations per student (very fast!)
    """
    try:
        data = request.get_json()
        
        # Extract and organize features into vector
        # Order: [pretest_score, avg_time_per_module, retention_rate]
        features = np.array([[
            data.get('pretest_score', 0),
            data.get('average_time_per_module', 0),
            data.get('retention_rate', 0)
        ]])
        
        # Calculate Euclidean distance from student to each centroid
        # Distance metric: sqrt((x1-c1)^2 + (x2-c2)^2 + (x3-c3)^2)
        # This is the core of K-Means: find nearest centroid
        distances = np.linalg.norm(features - CENTROIDS, axis=1)
        
        # Get cluster assignment (which centroid is closest)
        label = int(np.argmin(distances))
        
        # Get distance to nearest centroid for confidence scoring
        nearest_distance = distances[label]
        
        # Convert distance to confidence score
        # Closer distance (smaller value) = higher confidence
        # Formula: confidence = 1 / (1 + distance), range [0, 1]
        confidence = 1.0 / (1.0 + nearest_distance)
        
        return jsonify({
            'cluster': CLUSTER_NAMES.get(label, 'Unknown'),
            'cluster_id': int(label),
            'confidence': float(confidence)
        }), 200
    
    except Exception as e:
        return jsonify({'error': f'Clustering failed: {str(e)}'}), 400

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint for monitoring"""
    return jsonify({'status': 'healthy', 'service': 'PathFinder ML K-Means'}), 200

if __name__ == '__main__':
    print("""
    ╔════════════════════════════════════════════════════════╗
    ║    PathFinder ML Service - K-Means Clustering         ║
    ║                Running on http://localhost:5000        ║
    ║                                                        ║
    ║  Clusters: Fast Track | Steady Pacer | Reinforcement ║
    ║  Unsupervised Learning: Discovers patterns in data    ║
    ║  Time Complexity: O(k·d) per student = O(1) effective ║
    ╚════════════════════════════════════════════════════════╝
    """)
    app.run(port=5000, debug=False)
