import { useState, useEffect, useRef } from 'react';
import api from '../api';
import Card from '../components/Card';

export default function SessionTrackerPage() {
  const [isStudying, setIsStudying] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  
  const [subject, setSubject] = useState('Math');
  const [availableSubjects, setAvailableSubjects] = useState([]);
  const [customSubject, setCustomSubject] = useState('');
  const [sessionType, setSessionType] = useState('deep work');
  const [focusScore, setFocusScore] = useState(5);
  const [message, setMessage] = useState('');

  // Distraction engine state
  const [distractions, setDistractions] = useState(0);
  const inactivityTimer = useRef(null);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const res = await api.get('/subjects');
        if (res.data.success && Array.isArray(res.data.data)) {
          setAvailableSubjects(res.data.data);
          // Set default subject to first in list if not already set or Math
          if (res.data.data.length > 0 && !res.data.data.find(s => s.name === subject)) {
            setSubject(res.data.data[0].name);
          }
        }
      } catch (err) {
        console.error("Failed to fetch subjects", err);
      }
    };
    fetchSubjects();
  }, []);

  // Timer logic
  useEffect(() => {
    let interval;
    if (isStudying) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isStudying, startTime]);

  // Distraction tracking logic (Visibility change + Inactivity)
  useEffect(() => {
    if (!isStudying) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setDistractions(prev => prev + 1);
      }
    };

    const resetInactivityTimer = () => {
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
      inactivityTimer.current = setTimeout(() => {
        setDistractions(prev => prev + 1);
      }, 120000);
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("mousemove", resetInactivityTimer);
    window.addEventListener("keydown", resetInactivityTimer);

    resetInactivityTimer();

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("mousemove", resetInactivityTimer);
      window.removeEventListener("keydown", resetInactivityTimer);
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    };
  }, [isStudying]);

  const handleStart = () => {
    if (subject === 'Other' && !customSubject.trim()) {
      setMessage("Please specify the subject name.");
      return;
    }
    setIsStudying(true);
    setStartTime(Date.now());
    setElapsedTime(0);
    setDistractions(0);
    setMessage('');
  };

  const handleStop = async () => {
    setIsStudying(false);
    const durationMinutes = Math.max(1, Math.floor(elapsedTime / 60)); 
    let finalSubject = subject;

    try {
      // If 'Other' was used, persist the new subject first
      if (subject === 'Other' && customSubject.trim()) {
        const subRes = await api.post('/subjects', { name: customSubject.trim() });
        if (subRes.data.success) {
          finalSubject = subRes.data.data.name;
          // Refresh list for future use
          const updatedSubs = await api.get('/subjects');
          setAvailableSubjects(updatedSubs.data.data);
          setSubject(finalSubject);
          setCustomSubject('');
        }
      }

      const calculatedScore = Math.max(1, Math.min(10, Math.round(10 - (distractions * 1.5))));
      setFocusScore(calculatedScore);

      await api.post('/sessions', {
        subject: finalSubject,
        sessionType,
        duration: durationMinutes,
        startTime: new Date(startTime).toISOString(),
        focusScore: Number(calculatedScore),
        distractionCount: distractions,
        breakDuration: 0
      });
      
      let aiFeedback = "Perfect focus detected!";
      if (distractions > 0) aiFeedback = `AI detected ${distractions} distractions. Adjusted score to ${calculatedScore}.`;
      
      setMessage(`Intelligence Report: ${aiFeedback} Logged ${durationMinutes} minutes of ${finalSubject}.`);
    } catch (err) {
      console.error(err);
      setMessage("Failed to save session.");
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <header style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h1>Deep Work Tracker</h1>
        <p>Log your sessions. Our engine monitors distractions automatically.</p>
      </header>

      <Card style={{ padding: '40px', textAlign: 'center', transition: 'border 0.3s', border: distractions > 2 ? '1px solid var(--danger)' : '' }}>
        <div style={{ fontSize: '5rem', fontWeight: 700, margin: '10px 0', color: isStudying ? 'var(--primary)' : 'var(--text-main)', transition: 'color 0.3s' }}>
          {formatTime(elapsedTime)}
        </div>

        {isStudying && (
           <div style={{ marginBottom: '20px', color: distractions > 0 ? 'var(--danger)' : 'var(--text-muted)' }}>
             Distractions detected: <strong>{distractions}</strong>
           </div>
        )}

        {isStudying ? (
          <div>
            <p style={{ marginBottom: '20px' }}>Focusing on <strong>{subject === 'Other' ? customSubject : subject}</strong> ({sessionType})...</p>
            <div className="input-group">
              <label>Rate your focus feeling right now (1-10)</label>
              <input type="range" min="1" max="10" value={focusScore} onChange={(e) => setFocusScore(e.target.value)} />
              <span style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--primary)' }}>{focusScore}</span>
            </div>
            <button className="btn btn-danger" onClick={handleStop} style={{ marginTop: '20px', width: '100%', padding: '16px' }}>
              Stop & Save Session
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'left' }}>
            <div className="input-group">
              <label>What are you studying?</label>
              <select value={subject} onChange={e => setSubject(e.target.value)}>
                {availableSubjects.map(s => (
                  <option key={s._id} value={s.name}>{s.name}</option>
                ))}
                <option value="Other">+ Add New Subject...</option>
              </select>
            </div>

            {subject === 'Other' && (
              <div className="input-group animate-fade-in" style={{ marginTop: '-8px' }}>
                <input 
                  type="text" 
                  placeholder="Enter custom subject name..." 
                  value={customSubject}
                  onChange={e => setCustomSubject(e.target.value)}
                  autoFocus
                  style={{ borderLeft: '4px solid var(--primary)' }}
                />
              </div>
            )}

            <div className="input-group">
              <label>Session Type</label>
              <select value={sessionType} onChange={e => setSessionType(e.target.value)}>
                <option value="deep work">Deep Work</option>
                <option value="revision">Revision</option>
                <option value="casual">Casual Musing</option>
              </select>
            </div>
            
            <button className="btn btn-primary" onClick={handleStart} style={{ marginTop: '10px', padding: '16px' }}>
              Start Focus Protocol
            </button>

            {message && (
              <div style={{ marginTop: '20px', padding: '16px', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', color: message.includes('Failed') ? 'var(--danger)' : 'var(--success)', borderRadius: '12px', textAlign: 'center', fontSize: '0.9rem' }}>
                {message}
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
