import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import '../styles/Notes.css';

interface Note {
  id: number;
  title: string;
  content: string;
  order_num: number;
}

const Notes: React.FC = () => {
  const { studentId, topicId } = useParams<{ studentId: string; topicId: string }>();
  const navigate = useNavigate();
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeNote, setActiveNote] = useState(0);
  const [loading, setLoading] = useState(true);
  const [topicName, setTopicName] = useState('');
  const [readingProgress, setReadingProgress] = useState(0);

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const response = await fetch(`/api/notes/${topicId}`);
        const data = await response.json();
        setNotes(Array.isArray(data.notes) ? data.notes : []);
      } catch (error) {
        console.error('Failed to fetch notes:', error);
        setNotes([]);
      } finally {
        setLoading(false);
      }
    };

    const fetchTopic = async () => {
      try {
        const response = await fetch(`/api/topic-detail/${studentId}/${topicId}`);
        const data = await response.json();
        setTopicName(data.topic?.name || 'Topic');
      } catch (error) {
        console.error('Failed to fetch topic:', error);
      }
    };

    fetchNotes();
    fetchTopic();
  }, [studentId, topicId]);

  useEffect(() => {
    if (notes.length === 0) {
      setReadingProgress(0);
      return;
    }
    const progress = Math.round(((activeNote + 1) / notes.length) * 100);
    setReadingProgress(progress);
  }, [activeNote, notes.length]);

  const handleNext = () => {
    if (activeNote < notes.length - 1) {
      setActiveNote(activeNote + 1);
      return;
    }
    navigate(`/mcq/${studentId}/${topicId}`);
  };

  const handlePrevious = () => {
    if (activeNote > 0) {
      setActiveNote(activeNote - 1);
    }
  };

  if (loading) {
    return (
      <div className="notes-container">
        <div className="loading">
          <div className="loader"></div>
          <p>Loading educational content...</p>
        </div>
      </div>
    );
  }

  const currentNote = notes[activeNote];

  return (
    <div className="notes-container">
      <div className="notes-header">
        <button className="back-btn" onClick={() => navigate(`/study-path/${studentId}`)}>
          {'<-'} Back
        </button>
        <h1>{topicName}</h1>
        <div className="progress-info">{readingProgress}% Read</div>
      </div>

      <div className="notes-progress-bar">
        <div className="progress-fill" style={{ width: `${readingProgress}%` }}></div>
      </div>

      <div className="notes-content">
        <div className="note-sidebar">
          <div className="sidebar-title">Learning Path</div>
          {notes.map((note, idx) => (
            <button
              key={idx}
              className={`note-item ${activeNote === idx ? 'active' : ''}`}
              onClick={() => setActiveNote(idx)}
            >
              <span className="note-number">{idx + 1}</span>
              <span className="note-title">{note.title}</span>
              {activeNote >= idx && <span className="check-mark">OK</span>}
            </button>
          ))}
        </div>

        <div className="main-content">
          {notes.length === 0 && (
            <article className="note-article">
              <h2 className="note-heading">Notes are not available for this topic</h2>
              <div className="note-body">
                <p className="note-paragraph">Please restart backend and refresh this page.</p>
              </div>
            </article>
          )}

          {currentNote && (
            <article className="note-article">
              <h2 className="note-heading">{currentNote.title}</h2>
              <div className="note-body">
                {currentNote.content.split('\n\n').map((paragraph, idx) => (
                  <p key={idx} className="note-paragraph">
                    {paragraph}
                  </p>
                ))}
              </div>
            </article>
          )}

          <div className="note-navigation">
            <button className="nav-btn prev-btn" onClick={handlePrevious} disabled={activeNote === 0 || notes.length === 0}>
              {'<-'} Previous
            </button>

            <div className="nav-info">Note {notes.length === 0 ? 0 : activeNote + 1} of {notes.length}</div>

            <button className="nav-btn next-btn" onClick={handleNext} disabled={notes.length === 0}>
              {activeNote === notes.length - 1 ? 'Start Test ->' : 'Next ->'}
            </button>
          </div>

          <div className="study-tips">
            <h3>Study Tips</h3>
            <ul>
              <li>Read all sections carefully</li>
              <li>Take notes on key concepts</li>
              <li>Explain concepts in your own words</li>
              <li>After reading, take the MCQ test</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notes;
