import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface Question {
  id: number;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: string;
}

const DynamicQuiz: React.FC = () => {
  const { topicName } = useParams<{ topicName: string }>();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchQuiz() {
      try {
        const resp = await axios.post(`${API_URL}/api/generate-dynamic-quiz`, {
          topicName: topicName || ''
        });
        setQuestions(resp.data.questions || []);
      } catch (err: any) {
        console.error(err);
        setError(err?.response?.data?.error || 'Failed to generate dynamic quiz');
      } finally {
        setLoading(false);
      }
    }
    fetchQuiz();
  }, [topicName]);

  const handleOptionSelect = (qId: number, option: string) => {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [qId]: option }));
  };

  const handleSubmit = () => {
    if (Object.keys(answers).length < questions.length) {
      alert('Please answer all questions before submitting.');
      return;
    }

    let correctCount = 0;
    questions.forEach((q) => {
      // Normalize to uppercase — Gemini sometimes returns lowercase correct_option (e.g., "b" vs "B")
      const userAnswer = (answers[q.id] || '').toUpperCase();
      const correctAnswer = (q.correct_option || '').toUpperCase();
      if (userAnswer === correctAnswer) {
        correctCount++;
      }
    });

    const finalScore = Math.round((correctCount / questions.length) * 100);
    setScore(finalScore);
    setSubmitted(true);
  };

  if (loading) {
    return (
      <main className="container">
        <div className="card loading" style={{ marginTop: '2rem' }}>
          <div className="loader"></div>
          <p>Generating practice quiz for {topicName || ''}...</p>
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
        <h2 style={{ fontSize: '2.5rem', marginTop: 0 }}>📝 Quiz: {topicName || ''}</h2>
        
        {submitted && (
          <div className={score >= 70 ? 'success' : 'warning'} style={{ marginBottom: '2rem' }}>
            <h3 style={{ margin: 0, width: '100%', textAlign: 'center' }}>
              Your Score: {score}% ({score >= 70 ? 'Great job!' : 'Keep practicing!'})
            </h3>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {(questions || []).map((q, index) => (
            <div key={q.id} className="card" style={{ margin: 0, padding: '1.5rem', borderLeft: submitted ? ((answers[q.id] || '').toUpperCase() === (q.correct_option || '').toUpperCase() ? '4px solid var(--color-success)' : '4px solid var(--color-error)') : '4px solid var(--color-primary)' }}>
              <h3 style={{ marginTop: 0 }}>{index + 1}. {q.question}</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
                {['A', 'B', 'C', 'D'].map((opt) => {
                  const optText = q[`option_${opt.toLowerCase()}` as keyof Question] as string;
                  const isSelected = answers[q.id] === opt;
                  const isCorrectAnswer = submitted && (q.correct_option || '').toUpperCase() === opt.toUpperCase();
                  const isWrongAnswer = submitted && isSelected && (q.correct_option || '').toUpperCase() !== opt.toUpperCase();
                  
                  let optStyle: React.CSSProperties = {
                    padding: '1rem',
                    border: '2px solid var(--color-border)',
                    borderRadius: 'var(--radius-sm)',
                    cursor: submitted ? 'default' : 'pointer',
                    background: isSelected ? 'var(--color-bg-base)' : 'transparent',
                    borderColor: isSelected ? 'var(--color-primary)' : 'var(--color-border)',
                    transition: 'all 0.2s ease',
                  };

                  if (submitted) {
                    if (isCorrectAnswer) {
                      optStyle.background = 'var(--color-success-bg)';
                      optStyle.borderColor = 'var(--color-success)';
                    } else if (isWrongAnswer) {
                      optStyle.background = 'var(--color-error-bg)';
                      optStyle.borderColor = 'var(--color-error)';
                    }
                  }

                  return (
                    <div 
                      key={opt} 
                      onClick={() => handleOptionSelect(q.id, opt)}
                      style={optStyle}
                      className={!submitted && !isSelected ? 'hover-effect' : ''}
                    >
                      <strong>{opt}.</strong> {optText}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {!submitted && (
          <div style={{ marginTop: '3rem', textAlign: 'center' }}>
            <button onClick={handleSubmit} style={{ padding: '1rem 3rem', fontSize: '1.2rem' }}>
              Submit Answers
            </button>
          </div>
        )}
      </div>
    </main>
  );
};

export default DynamicQuiz;
