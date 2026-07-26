import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface Note {
  id: number;
  title: string;
  content: string;
  order_num: number;
}

const DynamicNotes: React.FC = () => {
  const { moduleName } = useParams<{ moduleName: string }>();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchDynamicNotes() {
      try {
        const resp = await axios.post(`${API_URL}/api/generate-dynamic-notes`, {
          moduleName: decodeURIComponent(moduleName || '')
        });
        setNotes(resp.data.notes || []);
      } catch (err: any) {
        console.error(err);
        setError(err?.response?.data?.error || 'Failed to generate dynamic notes');
      } finally {
        setLoading(false);
      }
    }
    fetchDynamicNotes();
  }, [moduleName]);

  if (loading) {
    return (
      <main className="container">
        <div className="card loading" style={{ marginTop: '2rem' }}>
          <div className="loader"></div>
          <p>Generating expert notes for {decodeURIComponent(moduleName || '')}...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="container">
        <div className="error">
          <p>{error}</p>
        </div>
        <button onClick={() => navigate(-1)} className="secondary" style={{ marginTop: '1rem' }}>
          ← Go Back
        </button>
      </main>
    );
  }

  return (
    <main className="container">
      <div className="card" style={{ padding: '2rem' }}>
        <button onClick={() => navigate(-1)} className="secondary" style={{ marginBottom: '2rem' }}>
          ← Back
        </button>
        <h2 style={{ fontSize: '2.5rem', marginTop: 0 }}>📚 {decodeURIComponent(moduleName || '')}</h2>

        {(!notes || notes.length === 0) ? (
          <p>No content generated for this module.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '2rem' }}>
            {(notes || []).map((note) => (
              <div key={note.id} className="card" style={{ margin: 0, padding: '1.5rem', borderLeft: '4px solid var(--color-primary)' }}>
                <h3>{note.title}</h3>
                <p style={{ whiteSpace: 'pre-wrap' }}>{note.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default DynamicNotes;
