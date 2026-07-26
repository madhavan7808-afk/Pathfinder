import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

interface Progress {
  topicId: number;
  topicName: string;
  score: number;
}

const Progress: React.FC = () => {
  const { studentId } = useParams<{ studentId: string }>();
  const [progress, setProgress] = useState<Progress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const [topicId, setTopicId] = useState<number>(0);
  const [scoreInput, setScoreInput] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function fetchProgress() {
      if (studentId) {
        try {
          const resp = await axios.get(`/api/progress/${studentId}`);
          setProgress(resp.data.progress);
        } catch (err) {
          console.error(err);
          setError('Failed to load progress');
        } finally {
          setLoading(false);
        }
      }
    }
    fetchProgress();
  }, [studentId]);

  const submitQuiz = async () => {
    if (!studentId) return;
    if (topicId === 0) {
      alert('Please select a topic');
      return;
    }
    if (scoreInput < 0 || scoreInput > 100) {
      alert('Score must be between 0-100');
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(`/api/progress/${studentId}`, {
        topicId,
        score: scoreInput,
      });
      // refresh data
      const resp = await axios.get(`/api/progress/${studentId}`);
      setProgress(resp.data.progress);
      
      if (scoreInput < 50) {
        alert(`⚠️ Remedial content detected!\nYour path has been updated with prerequisite topics.`);
      } else {
        alert('✅ Great score! Keep up the momentum!');
      }
      
      setTopicId(0);
      setScoreInput(0);
    } catch (err) {
      console.error(err);
      alert('Failed to submit quiz score');
    } finally {
      setSubmitting(false);
    }
  };

  const getScoreClass = (score: number): string => {
    if (score >= 80) return 'score-high';
    if (score >= 60) return 'score-medium';
    return 'score-low';
  };

  const getScoreEmoji = (score: number): string => {
    if (score >= 80) return '🌟';
    if (score >= 60) return '⭐';
    return '📚';
  };

  const avgScore = progress.length > 0 ? 
    Math.round(progress.reduce((sum, p) => sum + p.score, 0) / progress.length) : 0;

  if (loading) return <main><div className="loading">⏳ Loading progress...</div></main>;

  return (
    <main>
      <h2>📊 Progress & Re-evaluation</h2>
      
      {error && <div className="error">{error}</div>}
      
      {progress.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#999', padding: '2rem' }}>
          No quiz scores yet. Start learning!
        </p>
      ) : (
        <>
          <div style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            padding: '1.5rem',
            borderRadius: '8px',
            marginBottom: '2rem',
            textAlign: 'center',
            maxWidth: '400px',
            margin: '0 auto 2rem'
          }}>
            <h3 style={{ margin: '0 0 0.5rem 0' }}>Average Score</h3>
            <p style={{ fontSize: '2.5rem', margin: 0, fontWeight: 'bold' }}>{avgScore}%</p>
          </div>

          <ul>
            {progress.map((p) => (
              <li key={p.topicId} style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: '1.1rem', fontWeight: '500' }}>{p.topicName}</span>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <span className={getScoreClass(p.score)} style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
                    {getScoreEmoji(p.score)} {p.score}%
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <div style={{ background: '#f8f9fa', padding: '2rem', borderRadius: '8px', marginTop: '2rem', maxWidth: '500px', margin: '2rem auto' }}>
        <h3 style={{ color: '#333', marginTop: 0 }}>📝 Record Quiz Result</h3>
        
        <div>
          <label htmlFor="topicId" style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>
            Topic ID:
          </label>
          <input
            id="topicId"
            type="number"
            min="1"
            value={topicId}
            onChange={(e) => setTopicId(Number(e.target.value))}
            placeholder="Enter topic ID from your study path"
          />
          <small style={{ color: '#999' }}>ID of the topic you just studied</small>
        </div>
        
        <div style={{ marginTop: '1rem' }}>
          <label htmlFor="score" style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>
            Quiz Score (%):
          </label>
          <input
            id="score"
            type="number"
            min="0"
            max="100"
            value={scoreInput}
            onChange={(e) => setScoreInput(Number(e.target.value))}
            placeholder="0-100"
          />
          <small style={{ color: '#999' }}>Your score on the topic quiz</small>
        </div>

        <button 
          onClick={submitQuiz} 
          disabled={submitting}
          style={{ width: '100%', marginTop: '1.5rem' }}
        >
          {submitting ? '⏳ Submitting...' : '✅ Submit Quiz Score'}
        </button>
      </div>

      <div style={{
        background: '#f0f4ff',
        padding: '1.5rem',
        borderRadius: '8px',
        marginTop: '2rem',
        maxWidth: '600px',
        margin: '2rem auto'
      }}>
        <h3 style={{ margin: '0 0 1rem 0', color: '#667eea' }}>💡 How Re-evaluation Works</h3>
        <p style={{ margin: '0.5rem 0', fontSize: '0.95rem' }}>
          • When you score &lt;50% on a topic, the system triggers dynamic intelligence
        </p>
        <p style={{ margin: '0.5rem 0', fontSize: '0.95rem' }}>
          • Your learning profile is re-classified using K-Means
        </p>
        <p style={{ margin: '0.5rem 0', fontSize: '0.95rem' }}>
          • Remedial prerequisites are automatically injected
        </p>
        <p style={{ margin: '0.5rem 0', fontSize: '0.95rem' }}>
          • Your study path is regenerated using topological sort
        </p>
      </div>

      <div style={{ textAlign: 'center', marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button onClick={() => navigate(`/study-path/${studentId}`)}>
          ← Study Path
        </button>
        <button onClick={() => navigate(`/roadmap/${studentId}`)}>
          🗺️ Roadmap
        </button>
        <button onClick={() => navigate('/')}>
          🏠 Home
        </button>
      </div>
    </main>
  );
};

export default Progress;
