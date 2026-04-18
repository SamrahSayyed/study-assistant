import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { BookOpen, BarChart3, PlayCircle, CalendarClock, BrainCircuit, Moon, Sun } from 'lucide-react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import DashboardPage from './pages/Dashboard';
import SessionTrackerPage from './pages/SessionTracker';
import AnalyticsPage from './pages/Analytics';
import FocusInsightsPage from './pages/FocusInsights';
import SchedulerPage from './pages/Scheduler';
import './index.css';

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  return (
    <div 
      onClick={toggleTheme}
      style={{
        width: '50px', height: '26px', borderRadius: '13px',
        background: isDark ? 'var(--primary)' : '#cbd5e1',
        position: 'relative', cursor: 'pointer', transition: 'background 0.3s'
      }}
      title="Toggle Dark/Light Theme"
    >
      <div style={{
        width: '22px', height: '22px', borderRadius: '50%', background: '#fff',
        position: 'absolute', top: '2px', left: isDark ? '26px' : '2px',
        transition: 'left 0.3s', display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        {isDark ? <Moon size={14} color="#111827" /> : <Sun size={14} color="#f59e0b" />}
      </div>
    </div>
  );
}

function Sidebar() {
  return (
    <nav className="card" style={{ height: '100%', margin: '16px', display: 'flex', flexDirection: 'column', width: '260px', borderRadius: '24px' }}>
      <div style={{ padding: '16px 0', borderBottom: '1px solid var(--glass-border)', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
          <BookOpen color="var(--primary)" /> FocusAI
        </h2>
        <ThemeToggle />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
        <NavLink to="/" className={({isActive}) => `sidebar-link ${isActive ? 'active' : ''}`} style={linkStyle}>
          <BarChart3 size={20} /> Dashboard
        </NavLink>
        <NavLink to="/tracker" className={({isActive}) => `sidebar-link ${isActive ? 'active' : ''}`} style={linkStyle}>
          <PlayCircle size={20} /> Tracker Hub
        </NavLink>
        <NavLink to="/analytics" className={({isActive}) => `sidebar-link ${isActive ? 'active' : ''}`} style={linkStyle}>
          <BrainCircuit size={20} /> Global AI Insights
        </NavLink>
        <NavLink to="/focus-insights" className={({isActive}) => `sidebar-link ${isActive ? 'active' : ''}`} style={linkStyle}>
          <BarChart3 size={20} /> Focus Heatmap
        </NavLink>
        <NavLink to="/scheduler" className={({isActive}) => `sidebar-link ${isActive ? 'active' : ''}`} style={linkStyle}>
          <CalendarClock size={20} /> Smart Scheduler
        </NavLink>
      </div>
      
      <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
         v2.0.0
      </div>
    </nav>
  );
}

const linkStyle = {
  display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderRadius: '12px',
  color: 'var(--text-muted)', textDecoration: 'none', transition: 'all 0.3s', fontWeight: 500
};

const style = document.createElement('style');
style.textContent = `
  .sidebar-link:hover { background: rgba(128, 128, 128, 0.1); color: var(--text-main); }
  .sidebar-link.active { background: rgba(99, 102, 241, 0.15); color: var(--primary); border-left: 4px solid var(--primary); border-top-left-radius: 0; border-bottom-left-radius: 0;}
`;
document.head.append(style);

function App() {
  return (
    <ThemeProvider>
      <Router>
        <div className="app-container">
          <Sidebar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/tracker" element={<SessionTrackerPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/focus-insights" element={<FocusInsightsPage />} />
              <Route path="/scheduler" element={<SchedulerPage />} />
            </Routes>
          </main>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;
