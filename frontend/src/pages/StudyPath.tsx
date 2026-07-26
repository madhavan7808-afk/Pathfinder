import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import '../styles/StudyPath.css';

interface Topic {
  id: number;
  name: string;
  order: number;
}

const StudyPath: React.FC = () => {
  const { studentId } = useParams<{ studentId: string }>();
  const [path, setPath] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchPath() {
      if (studentId) {
        try {
          const resp = await axios.get(`/api/study-path/${studentId}`);
          setPath(resp.data.path);
        } catch (err) {
          console.error(err);
          setError('Failed to generate study path');
        } finally {
          setLoading(false);
        }
      }
    }
    fetchPath();
  }, [studentId]);

  const handleStartTopic = (topicId: number) => {
    navigate(`/notes/${studentId}/${topicId}`);
  };

  if (loading) {
    return (
      <main className="study-path-container loading-state">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Generating your personalized learning path...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="study-path-container error-state">
        <div className="error-message">
          <span>⚠️</span>
          <p>{error}</p>
          <button onClick={() => navigate('/')}>← Go Back</button>
        </div>
      </main>
    );
  }

  return (
    <main className="study-path-container">
      <div className="path-header">
        <h1>🎓 Your Learning Path</h1>
        <p className="subtitle">Topics ordered to build knowledge progressively</p>
      </div>

      <div className="path-description">
        <div className="info-card">
          <span className="icon">📚</span>
          <div>
            <h3>About This Path</h3>
            <p>This learning path is personalized based on your learning profile. Topics are ordered intelligently to ensure you master prerequisites before advancing.</p>
          </div>
        </div>
      </div>

      {path.length === 0 ? (
        <div className="empty-state">
          <p>No topics available yet</p>
        </div>
      ) : (
        <div className="topics-grid">
          {path.map((topic, index) => (
            <div key={topic.id} className="topic-card">
              <div className="topic-order">
                <span className="order-number">{String(index + 1).padStart(2, '0')}</span>
              </div>
              <div className="topic-content">
                <h3 className="topic-name">{topic.name}</h3>
                <p className="topic-instruction">Click to start learning</p>
              </div>
              <button 
                className="topic-action-btn"
                onClick={() => handleStartTopic(topic.id)}
                title="Click to read notes and take the test"
              >
                <span>Start →</span>
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="path-actions">
        <button className="btn btn-secondary" onClick={() => navigate('/')}>
          ← Back to Profile
        </button>
        <button className="btn btn-primary" onClick={() => navigate(`/roadmap/${studentId}`)}>
          View Interactive Roadmap →
        </button>
        <button className="btn btn-info" onClick={() => navigate(`/topic-progress/${studentId}/${path[0]?.id}`)}>
          📊 Track Progress
        </button>
      </div>

      <div className="learning-guide">
        <h3>💡 How to Use This Path</h3>
        <ol>
          <li>Click "Start →" on any topic to read educational materials</li>
          <li>Complete reading all lessons for the topic</li>
          <li>Take the MCQ assessment to test your understanding</li>
          <li>Your skill level updates automatically</li>
          <li>Move to the next topic when ready</li>
        </ol>
      </div>
    </main>
  );
};

export default StudyPath;
