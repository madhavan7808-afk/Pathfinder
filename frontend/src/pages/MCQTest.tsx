import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import '../styles/MCQTest.css';

interface Question {
  id: number;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  order_num: number;
}

const MCQTest: React.FC = () => {
  const { studentId, topicId } = useParams<{ studentId: string; topicId: string }>();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [topicName, setTopicName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [timeSpent, setTimeSpent] = useState(0);
  const [submitError, setSubmitError] = useState('');
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    if (loading || submitted) {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    startTimeRef.current = Date.now() - timeSpent * 1000;
    timerRef.current = window.setInterval(() => {
      setTimeSpent(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [loading, submitted, topicId, studentId]);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const response = await fetch(`/api/mcq/${topicId}`);
        const data = await response.json();
        setQuestions(Array.isArray(data.questions) ? data.questions : []);
      } catch (error) {
        console.error('Failed to fetch questions:', error);
        setQuestions([]);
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

    fetchQuestions();
    fetchTopic();
  }, [studentId, topicId]);

  const handleAnswerSelect = (questionId: number, option: string) => {
    setAnswers({
      ...answers,
      [questionId]: option
    });
  };

  const handleSubmitTest = async () => {
    setSubmitError('');
    try {
      const response = await fetch(`/api/submit-test/${studentId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicId: parseInt(topicId || '0', 10),
          answers
        })
      });
      const resultData = await response.json();
      if (!response.ok || !resultData.success) {
        setSubmitError(resultData.error || 'Failed to submit test');
        return;
      }
      setResult(resultData);
      setSubmitted(true);
    } catch (error) {
      console.error('Failed to submit test:', error);
      setSubmitError('Error submitting test');
    }
  };

  const handleContinue = () => {
    navigate(`/topic-progress/${studentId}/${topicId}`);
  };

  const handleRetakeTest = () => {
    setAnswers({});
    setCurrentIndex(0);
    setSubmitted(false);
    setResult(null);
    setSubmitError('');
    setTimeSpent(0);
    startTimeRef.current = Date.now();
  };

  if (loading) {
    return (
      <div className="mcq-container">
        <div className="loading">
          <div className="loader"></div>
          <p>Loading assessment...</p>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="mcq-container">
        <div className="results-card">
          <h2>Questions are not available yet</h2>
          <p className="result-message">Please go back to notes and try again after backend restart.</p>
          <div className="result-actions">
            <button className="btn-primary" onClick={() => navigate(`/notes/${studentId}/${topicId}`)}>
              {'<-'} Back to Notes
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (submitted && result) {
    const percentage = result.score;
    const passed = percentage >= 60;

    return (
      <div className="mcq-container submitted">
        <div className="results-card">
          <h2>{passed ? 'Great Job!' : 'Keep Practicing!'}</h2>
          <p className="result-message">
            {passed ? 'You have demonstrated good understanding of this topic' : 'You need more practice to master this topic'}
          </p>
          <div className="result-stats">
            <div className="stat-item">
              <span className="stat-label">Score</span>
              <span className="stat-value">{percentage}%</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Correct Answers</span>
              <span className="stat-value">{result.correctCount}/{result.totalQuestions}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Time Spent</span>
              <span className="stat-value">{Math.floor(timeSpent / 60)}m {timeSpent % 60}s</span>
            </div>
          </div>
          <div className="result-actions">
            {passed ? (
              <button className="btn-primary" onClick={handleContinue}>
                Continue to Progress {'->'}
              </button>
            ) : (
              <>
                <button className="btn-secondary" onClick={handleRetakeTest}>Retake Test</button>
                <button className="btn-primary" onClick={() => navigate(`/notes/${studentId}/${topicId}`)}>
                  Review Notes
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const optionKeys = ['option_a', 'option_b', 'option_c', 'option_d'] as const;
  const optionLabels = ['A', 'B', 'C', 'D'];

  return (
    <div className="mcq-container">
      <div className="mcq-header">
        <button className="back-btn" onClick={() => navigate(`/notes/${studentId}/${topicId}`)}>
          {'<-'} Back to Notes
        </button>
        <h1>Assessment: {topicName}</h1>
        <div className="timer">{Math.floor(timeSpent / 60)}m {timeSpent % 60}s</div>
      </div>

      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}></div>
        <span className="progress-text">Question {currentIndex + 1} of {questions.length}</span>
      </div>

      <div className="mcq-content">
        {currentQuestion && (
          <div className="question-card">
            <div className="question-number">Question {currentIndex + 1}</div>
            <h2 className="question-text">{currentQuestion.question}</h2>

            <div className="options-grid">
              {optionKeys.map((optionKey, idx) => (
                <label key={idx} className={`option-button ${answers[currentQuestion.id] === optionLabels[idx] ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name={`question-${currentQuestion.id}`}
                    value={optionLabels[idx]}
                    checked={answers[currentQuestion.id] === optionLabels[idx]}
                    onChange={() => handleAnswerSelect(currentQuestion.id, optionLabels[idx])}
                  />
                  <div className="option-content">
                    <span className="option-label">{optionLabels[idx]}</span>
                    <span className="option-text">{currentQuestion[optionKey]}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="question-navigation">
          <button className="nav-btn prev-btn" onClick={() => setCurrentIndex(currentIndex - 1)} disabled={currentIndex === 0}>
            {'<-'} Previous
          </button>

          <div className="question-dots">
            {questions.map((question, idx) => (
              <button
                key={question.id}
                className={`dot ${idx === currentIndex ? 'active' : answers[question.id] ? 'answered' : ''}`}
                onClick={() => setCurrentIndex(idx)}
                title={`Question ${idx + 1}`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          {currentIndex === questions.length - 1 ? (
            <button className="nav-btn submit-btn" onClick={handleSubmitTest}>Submit Test {'->'}</button>
          ) : (
            <button className="nav-btn next-btn" onClick={() => setCurrentIndex(currentIndex + 1)}>Next {'->'}</button>
          )}
        </div>

        {submitError && (
          <div className="result-message" style={{ color: '#e74c3c' }}>
            {submitError}
          </div>
        )}
      </div>
    </div>
  );
};

export default MCQTest;
