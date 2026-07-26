import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

interface Node {
  id: number;
  name: string;
  status: 'pending' | 'completed';
}

const Roadmap: React.FC = () => {
  const { studentId } = useParams<{ studentId: string }>();
  const [nodes, setNodes] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchRoadmap() {
      if (studentId) {
        try {
          const resp = await axios.get(`/api/roadmap/${studentId}`);
          setNodes(resp.data.roadmap);
        } catch (err) {
          console.error(err);
          setError('Failed to load roadmap');
        } finally {
          setLoading(false);
        }
      }
    }
    fetchRoadmap();
  }, [studentId]);

  if (loading) return <main><div className="loading">⏳ Loading roadmap...</div></main>;
  if (error) return <main><div className="error">❌ {error}</div></main>;

  return (
    <main>
      <h2>🗺️ Visual Learning Roadmap</h2>
      <p style={{ textAlign: 'center', color: '#666', marginBottom: '1.5rem' }}>
        Track your progress through the curriculum
      </p>
      
      <ul>
        {nodes.map((n) => (
          <li key={n.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '1.1rem', color: '#000', fontWeight: '500' }}>{n.name}</span>
            <span className={n.status === 'completed' ? 'status-completed' : 'status-pending'}>
              {n.status === 'completed' ? '✅ Completed' : '⏳ Pending'}
            </span>
          </li>
        ))}
      </ul>
      
      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <button onClick={() => navigate(`/study-path/${studentId}`)}>
          ← Back to Path
        </button>
        <button onClick={() => navigate(`/progress/${studentId}`)}>
          📊 View Scores
        </button>
      </div>
    </main>
  );
};

export default Roadmap;
