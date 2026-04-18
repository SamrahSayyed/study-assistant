import { useState, useEffect } from 'react';
import api from '../api';
import Card from '../components/Card';
import { Calendar, RefreshCw, X, Plus } from 'lucide-react';

export default function SchedulerPage() {
  const [schedule, setSchedule] = useState([]);
  const [scheduleId, setScheduleId] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const [subjects, setSubjects] = useState([]);
  const [newSubject, setNewSubject] = useState('');
  
  const [timeSlots, setTimeSlots] = useState(["09:00 AM", "11:00 AM", "02:00 PM", "04:30 PM", "07:00 PM"]);
  const [newTime, setNewTime] = useState('');

  // Fetch subjects from backend
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const res = await api.get('/subjects');
        if (res.data.success && Array.isArray(res.data.data)) {
          setSubjects(res.data.data.map(s => s.name));
        }
      } catch (err) {
        console.error("Failed to fetch subjects", err);
      }
    };
    fetchSubjects();
  }, []);

  const generate = async () => {
    if (subjects.length === 0 || timeSlots.length === 0) return;
    setLoading(true);
    try {
      const res = await api.post('/generate-schedule', { subjects, timeSlots });
      if (res.data.success) {
        setSchedule(res.data.data);
        setScheduleId(res.data.scheduleId);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addSubject = async (e) => {
    e.preventDefault();
    const name = newSubject.trim();
    if (name && !subjects.includes(name)) {
      try {
        const res = await api.post('/subjects', { name });
        if (res.data.success) {
          setSubjects([...subjects, name]);
          setNewSubject('');
        }
      } catch (err) {
        console.error("Failed to persist subject", err);
      }
    }
  };

  const removeSubject = async (name) => {
    // We only remove from the current list, or do we want to delete from DB?
    // User requested "reflect on other tabs", so maybe just filter here
    setSubjects(subjects.filter(s => s !== name));
  };

  const addTime = (e) => {
    e.preventDefault();
    if (newTime.trim() && !timeSlots.includes(newTime.trim())) {
      setTimeSlots([...timeSlots, newTime.trim()]);
      setNewTime('');
    }
  };

  const removeTime = (tag) => {
    setTimeSlots(timeSlots.filter(t => t !== tag));
  };

  const toggleCompleted = async (idx) => {
    if (!scheduleId) return;
    const item = schedule[idx];
    const fresh = [...schedule];
    fresh[idx].completed = !fresh[idx].completed;
    setSchedule(fresh);
    
    try {
      await api.put(`/schedule/${scheduleId}/item/${item._id}`);
    } catch (err) {
      console.error("Failed to sync tick status", err);
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '900px', margin: '0 auto' }}>
      <header style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h1>Smart Visual Scheduler</h1>
        <p>AI generates your schedule by prioritizing subjects based on your history.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '2rem' }}>
        <Card>
          <h3 style={{ marginBottom: '16px' }}>Target Subjects</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
             {subjects.map(subj => (
               <div key={subj} style={{ background: 'var(--primary)', color: 'white', padding: '4px 12px', borderRadius: '16px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                 {subj} <X size={14} style={{ cursor: 'pointer' }} onClick={() => removeSubject(subj)} />
               </div>
             ))}
          </div>
          <form onSubmit={addSubject} style={{ display: 'flex', gap: '8px' }}>
            <input 
              value={newSubject} onChange={e => setNewSubject(e.target.value)}
              placeholder="Add subject..." style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'transparent', color: 'var(--text-main)' }}
            />
            <button type="submit" className="btn btn-secondary" style={{ padding: '8px' }}><Plus size={20} /></button>
          </form>
        </Card>

        <Card>
          <h3 style={{ marginBottom: '16px' }}>Time Slots</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
             {timeSlots.map(time => (
               <div key={time} style={{ background: 'var(--accent)', color: 'white', padding: '4px 12px', borderRadius: '16px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                 {time} <X size={14} style={{ cursor: 'pointer' }} onClick={() => removeTime(time)} />
               </div>
             ))}
          </div>
          <form onSubmit={addTime} style={{ display: 'flex', gap: '8px' }}>
            <input 
              value={newTime} onChange={e => setNewTime(e.target.value)}
              placeholder="e.g. 05:00 PM" style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'transparent', color: 'var(--text-main)' }}
            />
            <button type="submit" className="btn btn-secondary" style={{ padding: '8px' }}><Plus size={20} /></button>
          </form>
        </Card>
      </div>

      <button className="btn btn-primary" onClick={generate} disabled={loading || subjects.length === 0 || timeSlots.length === 0} style={{ width: '100%', marginBottom: '2rem', padding: '16px' }}>
         {loading ? <RefreshCw className="animate-spin" size={20} /> : <Calendar size={20} />}
         {loading ? ' Processing Combinatorics...' : ' Generate AI Optimized Schedule'}
      </button>

      {schedule.length > 0 && schedule.every(i => i.completed) ? (
         <Card style={{ textAlign: 'center', padding: '40px', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.3)', color: 'var(--success)' }}>
           <h2 style={{ marginBottom: '12px' }}>All Objectives Met! 🎉</h2>
           <p style={{ color: 'var(--text-muted)' }}>You have successfully finished all optimal assigned tasks for this schedule batch. Revise your parameters and generate a fresh one when you are ready to hit the books again.</p>
         </Card>
      ) : schedule.length > 0 && (
         <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {schedule.map((item, idx) => (
              <Card 
                key={idx} 
                style={{ 
                  display: 'flex', alignItems: 'center', padding: '16px 24px', cursor: 'pointer',
                  borderLeft: item.completed ? '4px solid var(--success)' : '4px solid var(--primary)',
                  opacity: item.completed ? 0.6 : 1, transition: 'all 0.3s'
                }}
                onClick={() => toggleCompleted(idx)}
              >
                 <div style={{ width: '130px', fontWeight: 'bold', color: item.completed ? 'var(--success)' : 'var(--text-muted)' }}>
                    {item.timeSlot}
                 </div>
                 <div style={{ flex: 1, textDecoration: item.completed ? 'line-through' : 'none' }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: 600 }}>{item.subject}</div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--accent)', marginTop: '4px' }}>{item.reason}</div>
                 </div>
                 <div style={{ padding: '8px', borderRadius: '50%', background: item.completed ? 'var(--success)' : 'rgba(0,0,0,0.05)', color: item.completed ? '#fff' : 'transparent', border: item.completed ? 'none' : '2px solid var(--glass-border)', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                   ✓
                 </div>
              </Card>
            ))}
         </div>
      )}
    </div>
  );
}
