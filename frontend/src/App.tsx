import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import ProfileInput from './pages/ProfileInput';
import StudyPath from './pages/StudyPath';
import Roadmap from './pages/Roadmap';
import Progress from './pages/Progress';
import Notes from './pages/Notes';
import MCQTest from './pages/MCQTest';
import SkillTracker from './pages/SkillTracker';
import DynamicNotes from './pages/DynamicNotes';
import DynamicQuiz from './pages/DynamicQuiz';
import './App.css';

function NavigationBar() {
  const location = useLocation();
  const isHome = location.pathname === '/';
  
  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <span className="logo-icon">📚</span>
          <span className="logo-text">Pathfinder</span>
        </Link>
        <div className="nav-menu">
          <Link 
            to="/" 
            className={`nav-link ${isHome ? 'active' : ''}`}
            title="Go to Profile Setup"
          >
            🏠 Home
          </Link>
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <NavigationBar />
      <Routes>
        <Route path="/" element={<ProfileInput />} />
        <Route path="/study-path/:studentId" element={<StudyPath />} />
        <Route path="/roadmap/:studentId" element={<Roadmap />} />
        <Route path="/progress/:studentId" element={<Progress />} />
        <Route path="/notes/:studentId/:topicId" element={<Notes />} />
        <Route path="/mcq/:studentId/:topicId" element={<MCQTest />} />
        <Route path="/topic-progress/:studentId/:topicId" element={<SkillTracker />} />
        <Route path="/dynamic-notes/:moduleName" element={<DynamicNotes />} />
        <Route path="/dynamic-quiz/:topicName" element={<DynamicQuiz />} />
      </Routes>
    </Router>
  );
}

export default App;
