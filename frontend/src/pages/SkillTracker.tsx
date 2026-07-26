import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import '../styles/SkillTracker.css';

interface Skill {
  topic_id: number;
  topic_name: string;
  skill_level: number;
  last_updated: string;
}

interface TestRecord {
  id: number;
  topic_id: number;
  topic_name: string;
  score: number;
  correct_answers: number;
  total_questions: number;
  submitted_at: string;
}

const SkillTracker: React.FC = () => {
  const { studentId, topicId } = useParams<{ studentId: string; topicId: string }>();
  const navigate = useNavigate();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [testHistory, setTestHistory] = useState<TestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [overallProgress, setOverallProgress] = useState(0);
  const [topicName, setTopicName] = useState('');

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const response = await fetch(`http://localhost:3000/api/skills/${studentId}`);
        const data = await response.json();
        setSkills(data.skills || []);

        // Calculate overall progress
        if (data.skills && data.skills.length > 0) {
          const avgSkill = data.skills.reduce((sum: number, s: Skill) => sum + s.skill_level, 0) / data.skills.length;
          setOverallProgress(Math.round(avgSkill * 100));
        }

        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch skills:', error);
        setLoading(false);
      }
    };

    const fetchTestHistory = async () => {
      try {
        const response = await fetch(`http://localhost:3000/api/test-history/${studentId}`);
        const data = await response.json();
        setTestHistory(data.testHistory || []);
      } catch (error) {
        console.error('Failed to fetch test history:', error);
      }
    };

    const fetchTopic = async () => {
      try {
        const response = await fetch(`http://localhost:3000/api/topic-detail/${studentId}/${topicId}`);
        const data = await response.json();
        setTopicName(data.topic.name);
      } catch (error) {
        console.error('Failed to fetch topic:', error);
      }
    };

    fetchSkills();
    fetchTestHistory();
    fetchTopic();
  }, [studentId, topicId]);

  const getSkillColor = (level: number) => {
    if (level >= 0.8) return '#4ade80'; // Green
    if (level >= 0.6) return '#facc15'; // Yellow
    if (level >= 0.4) return '#fb923c'; // Orange
    return '#ef4444'; // Red
  };

  const getSkillText = (level: number) => {
    if (level >= 0.8) return 'Mastered';
    if (level >= 0.6) return 'Proficient';
    if (level >= 0.4) return 'Developing';
    return 'Beginner';
  };

  const getSkillPercentage = (level: number) => {
    return Math.round(level * 100);
  };

  const currentTopicSkill = skills.find(s => s.topic_id === parseInt(topicId!));
  const currentTopicTests = testHistory.filter(t => t.topic_id === parseInt(topicId!));
  const improvementTrend = currentTopicTests.length > 1
    ? currentTopicTests[0].score - currentTopicTests[currentTopicTests.length - 1].score
    : 0;

  if (loading) {
    return (
      <div className="skill-tracker-container">
        <div className="loading">
          <div className="loader"></div>
          <p>Loading your progress...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="skill-tracker-container">
      <div className="tracker-header">
        <button className="back-btn" onClick={() => navigate(`/study-path/${studentId}`)}>
          ← Back to Study Path
        </button>
        <h1>Your Learning Progress</h1>
      </div>

      <div className="main-grid">
        {/* Left Column: Overall & Current Topic */}
        <div className="left-column">
          {/* Overall Progress Card */}
          <div className="card overall-progress">
            <div className="card-title">Overall Progress</div>
            <div className="progress-circle-large">
              <div className="circle-content">
                <span className="circle-value">{overallProgress}%</span>
                <span className="circle-label">Complete</span>
              </div>
              <svg className="progress-ring" viewBox="0 0 120 120">
                <circle
                  className="progress-ring-circle"
                  cx="60"
                  cy="60"
                  r="54"
                  style={{
                    strokeDashoffset: 339.29 - (339.29 * overallProgress) / 100
                  }}
                />
              </svg>
            </div>
            <div className="progress-stats">
              <div className="stat">
                <span className="stat-label">Topics Completed</span>
                <span className="stat-value">
                  {skills.filter(s => s.skill_level >= 0.6).length}/{skills.length}
                </span>
              </div>
              <div className="stat">
                <span className="stat-label">Tests Taken</span>
                <span className="stat-value">{testHistory.length}</span>
              </div>
            </div>
          </div>

          {/* Current Topic Card */}
          {currentTopicSkill && (
            <div className="card current-topic">
              <div className="card-title">Current Topic: {topicName}</div>
              <div className="skill-display">
                <div className="skill-bar-wrapper">
                  <div
                    className="skill-bar"
                    style={{
                      width: `${getSkillPercentage(currentTopicSkill.skill_level)}%`,
                      backgroundColor: getSkillColor(currentTopicSkill.skill_level)
                    }}
                  ></div>
                </div>
                <div className="skill-info">
                  <span className="skill-level">{getSkillPercentage(currentTopicSkill.skill_level)}%</span>
                  <span className="skill-badge" style={{ backgroundColor: getSkillColor(currentTopicSkill.skill_level) }}>
                    {getSkillText(currentTopicSkill.skill_level)}
                  </span>
                </div>
              </div>

              {improvementTrend !== 0 && (
                <div className={`improvement-trend ${improvementTrend > 0 ? 'positive' : 'negative'}`}>
                  {improvementTrend > 0 ? '📈' : '📉'} {Math.abs(improvementTrend).toFixed(1)}% from last attempt
                </div>
              )}

              <button
                className="btn-retake"
                onClick={() => navigate(`/notes/${studentId}/${topicId}`)}
              >
                Review & Retake Test
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Skills & History */}
        <div className="right-column">
          {/* All Skills */}
          <div className="card skills-list">
            <div className="card-title">Topic Skills</div>
            <div className="skills-container">
              {skills.map((skill) => (
                <div key={skill.topic_id} className="skill-item">
                  <div className="skill-header">
                    <span className="skill-name">{skill.topic_name}</span>
                    <span className="skill-value">{getSkillPercentage(skill.skill_level)}%</span>
                  </div>
                  <div className="skill-bar-small">
                    <div
                      className="bar-fill"
                      style={{
                        width: `${getSkillPercentage(skill.skill_level)}%`,
                        backgroundColor: getSkillColor(skill.skill_level)
                      }}
                    ></div>
                  </div>
                  <div className="skill-footer">
                    <span className="skill-status">{getSkillText(skill.skill_level)}</span>
                    <span className="last-updated">
                      {new Date(skill.last_updated).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Test History */}
          {currentTopicTests.length > 0 && (
            <div className="card test-history">
              <div className="card-title">Test Attempts for {topicName}</div>
              <div className="history-items">
                {currentTopicTests.map((test) => (
                  <div key={test.id} className="history-item">
                    <div className="date-box">{new Date(test.submitted_at).toLocaleDateString()}</div>
                    <div className="test-details">
                      <span className="score-badge">{test.score}%</span>
                      <span className="answers">{test.correct_answers}/{test.total_questions} correct</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Insights Section */}
      <div className="insights-section">
        <h2>📊 Learning Insights</h2>
        <div className="insights-grid">
          <div className="insight-card">
            <span className="insight-icon">🎯</span>
            <span className="insight-text">Focus on weak areas to improve overall understanding</span>
          </div>
          <div className="insight-card">
            <span className="insight-icon">⏱️</span>
            <span className="insight-text">Regular practice strengthens skill retention</span>
          </div>
          <div className="insight-card">
            <span className="insight-icon">📈</span>
            <span className="insight-text">You're making progress! Keep up the momentum</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SkillTracker;
