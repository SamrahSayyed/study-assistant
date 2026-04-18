import { useState, useEffect } from 'react';
import { Clock, Target, CalendarDays, BrainCircuit } from 'lucide-react';
import api from '../api';
import Card from '../components/Card';

export default function DashboardPage() {
  const [stats, setStats] = useState({ totalTime: 0, averageFocus: 0, totalSessions: 0, bestTimeSlot: '' });
  const [mySchedule, setMySchedule] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const [analyticsRes, scheduleRes] = await Promise.all([
        api.get('/analytics'),
        api.get('/schedule')
      ]);
      
      if (analyticsRes.data.success && analyticsRes.data.data) {
        setStats(analyticsRes.data.data);
      }
      
      if (scheduleRes.data.success && scheduleRes.data.data) {
         setMySchedule(scheduleRes.data.data);
      }
    } catch (err) {
      console.error("Failed to load dashboard payload", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const toggleTask = async (idx) => {
     if (!mySchedule) return;
     const item = mySchedule.items[idx];
     
     // optimistic ui update
     const freshSchedule = { ...mySchedule };
     freshSchedule.items[idx].completed = !freshSchedule.items[idx].completed;
     setMySchedule(freshSchedule);

     try {
       await api.put(`/schedule/${mySchedule._id}/item/${item._id}`);
     } catch (err) {
       console.error("Failed to toggle", err);
     }
  };

  if (loading) return <div className="animate-fade-in"><p>Loading your profile...</p></div>;

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: '2rem' }}>
        <h1>Welcome Back</h1>
        <p>Your comprehensive study command center.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '2rem' }}>
        <StatCard icon={<Clock color="var(--primary)" size={28} />} title="Total Study Time" value={`${stats.totalTime} min`} subtitle="All recorded sessions" />
        <StatCard icon={<Target color="var(--success)" size={28} />} title="Average Focus" value={`${stats.averageFocus} / 10`} subtitle="Consistent performance" />
        <StatCard icon={<CalendarDays color="var(--accent)" size={28} />} title="Total Sessions" value={stats.totalSessions} subtitle="Completed so far" />
        <StatCard icon={<BrainCircuit color="var(--warning)" size={28} />} title="Best Time Slot" value={stats.bestTimeSlot || 'N/A'} subtitle="AI analyzed pattern" />
      </div>

      <h2>Your Active Schedule</h2>
      <Card>
        {!mySchedule || mySchedule.items.length === 0 ? (
           <p style={{ color: 'var(--text-muted)' }}>You have no active schedules! Navigate to the <strong>Smart Scheduler</strong> on the sidebar to generate one.</p>
        ) : mySchedule.items.every(i => i.completed) ? (
           <div style={{ textAlign: 'center', padding: '30px', color: 'var(--success)', background: 'rgba(16, 185, 129, 0.05)', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
              <h3 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>Schedule Completed! 🎉</h3>
              <p style={{ color: 'var(--text-muted)' }}>Amazing work! You've successfully conquered all of today's optimal study targets.</p>
           </div>
        ) : (
           <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {mySchedule.items.map((item, idx) => (
                <div 
                  key={idx} 
                  style={{ 
                    display: 'flex', alignItems: 'center', padding: '12px 16px', background: 'rgba(0,0,0,0.05)', borderRadius: '8px',
                    borderLeft: item.completed ? '4px solid var(--success)' : '4px solid var(--primary)', cursor: 'pointer',
                    opacity: item.completed ? 0.6 : 1, transition: 'all 0.3s'
                  }}
                  onClick={() => toggleTask(idx)}
                >
                   <div style={{ width: '100px', fontWeight: 'bold', color: item.completed ? 'var(--success)' : 'var(--text-muted)' }}>
                      {item.timeSlot}
                   </div>
                   <div style={{ flex: 1, textDecoration: item.completed ? 'line-through' : 'none' }}>
                      <div style={{ fontSize: '1.1rem', fontWeight: 500 }}>{item.subject}</div>
                   </div>
                   <div style={{ padding: '4px', borderRadius: '50%', background: item.completed ? 'var(--success)' : 'transparent', color: item.completed ? '#fff' : 'transparent', border: item.completed ? 'none' : '2px solid var(--glass-border)', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                     ✓
                   </div>
                </div>
              ))}
           </div>
        )}
      </Card>
    </div>
  );
}

function StatCard({ icon, title, value, subtitle }) {
  return (
    <Card style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ padding: '8px', borderRadius: '12px', background: 'rgba(0,0,0,0.05)' }}>
          {icon}
        </div>
        <div style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>{title}</div>
      </div>
      <div style={{ fontSize: '2.5rem', fontWeight: 700, marginTop: '8px' }}>
        {value}
      </div>
      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        {subtitle}
      </div>
    </Card>
  );
}
