import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const ProfileInput: React.FC = () => {
  const navigate = useNavigate();
  const pretest = Number(localStorage.getItem('pathfinder_pretest')) || 75;
  const speed = Number(localStorage.getItem('pathfinder_speed')) || 45;
  const retention = Number(localStorage.getItem('pathfinder_retention')) || 75;
  
  const [topic, setTopic] = useState<string>(() => localStorage.getItem('pathfinder_topic') || '');
  const [generatedContent, setGeneratedContent] = useState<any>(() => {
    const saved = localStorage.getItem('pathfinder_content');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');

  React.useEffect(() => {
    localStorage.setItem('pathfinder_topic', topic);
  }, [topic]);

  React.useEffect(() => {
    if (generatedContent) {
      localStorage.setItem('pathfinder_content', JSON.stringify(generatedContent));
    } else {
      localStorage.removeItem('pathfinder_content');
    }
  }, [generatedContent]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchLoading(true);
    setSearchError('');
    setGeneratedContent(null);

    try {
      const resp = await axios.post(`${API_URL}/api/generate-path`, {
        topic,
        preTestScore: pretest,
        avgTime: speed,
        retentionRate: retention,
      });
      setGeneratedContent(resp.data);
    } catch (err: any) {
      console.error(err);
      const serverError = err?.response?.data?.error;
      setSearchError(serverError || 'Error generating content. Try again.');
    } finally {
      setSearchLoading(false);
    }
  };

  return (
    <main className="container">
        <div className="card" style={{ marginTop: '3rem', borderLeft: '4px solid var(--color-success)' }}>
          <h3 style={{ marginTop: '0' }}>🔍 Search for a Topic</h3>
          {searchError && <div className="error">{searchError}</div>}
          <form onSubmit={handleSearch} style={{ marginBottom: '1rem' }}>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Machine Learning, Data Structures"
              required
              style={{ marginBottom: '1rem' }}
            />
            <button type="submit" disabled={searchLoading} style={{ width: '100%' }}>
              {searchLoading ? '⏳ Generating...' : '🚀 Generate Path'}
            </button>
          </form>
          {generatedContent && (
            <div style={{ marginTop: '2rem' }}>
              <h4 style={{ color: 'var(--color-primary)' }}>📚 Detailed Study Modules</h4>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem', fontSize: '0.9rem' }}>Click any module to generate and view study notes.</p>
              <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                {generatedContent.modules.map((m: string, i: number) => (
                  <li 
                    key={i} 
                    className="hover-effect"
                    style={{ cursor: 'pointer', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: 0 }}
                    onClick={() => {
                       navigate(`/dynamic-notes/${encodeURIComponent(m)}`);
                    }}
                  >
                    <span>{m}</span>
                    <span style={{ color: 'var(--color-primary)' }}>→</span>
                  </li>
                ))}
              </ul>

              <h4 style={{ color: 'var(--color-primary)', marginTop: '2.5rem' }}>📝 Practice Quizzes</h4>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem', fontSize: '0.9rem' }}>Test your knowledge on these concepts.</p>
              <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                {/* As requested, clicking a quiz should open the quiz page. We will pass the main searched topic or individual concept */}
                {generatedContent.quiz.map((q: string, i: number) => (
                  <li 
                    key={i} 
                    className="hover-effect"
                    style={{ cursor: 'pointer', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: 0, borderLeftColor: 'var(--color-secondary)' }}
                    onClick={() => {
                        navigate(`/dynamic-quiz/${encodeURIComponent(q)}`);
                    }}
                  >
                    <span style={{ fontSize: '0.95rem' }}>{q}</span>
                    <span style={{ color: 'var(--color-secondary)' }}>→</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      
      <div className="card" style={{ marginTop: '3rem', background: 'var(--color-bg-surface)' }}>
        <h3 style={{ margin: '0 0 1.5rem 0', color: 'var(--color-primary)' }}>✨ How It Works</h3>
        <ul style={{ margin: 0 }}>
          <li>Search for a topic to study</li>
          <li>Gemini AI generates personalized modules and quiz</li>
        </ul>
      </div>
    </main>
  );
};

export default ProfileInput;
