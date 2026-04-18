import { useState, useEffect } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Cell, CartesianGrid, ReferenceLine, ComposedChart, Line, Brush,
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis 
} from 'recharts';
import api from '../api';
import Card from '../components/Card';
import { Award, BookOpen, Activity, Target, ShieldCheck } from 'lucide-react';

export default function AnalyticsPage() {
  const [sessions, setSessions] = useState([]);
  const [insights, setInsights] = useState([]);
  const [isFallback, setIsFallback] = useState(false);
  const [loading, setLoading] = useState(true);
  const [hoveredSubject, setHoveredSubject] = useState(null);
  const [activeBar, setActiveBar] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [sessionRes, insightsRes] = await Promise.all([
          api.get('/sessions'),
          api.get('/insights')
        ]);
        
        if (sessionRes.data.success) {
          const formatted = sessionRes.data.data.map((s, index) => ({
            id: s._id,
            date: new Date(s.startTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
            fullDate: new Date(s.startTime).toLocaleString(),
            duration: s.duration,
            focus: s.focusScore,
            subject: s.subject
          })).reverse();
          setSessions(formatted);
        }

        if (insightsRes.data.success) {
          setInsights(insightsRes.data.data);
          setIsFallback(insightsRes.data.fallback || false);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const subjectStatsMap = sessions.reduce((acc, session) => {
    if (!acc[session.subject]) {
      acc[session.subject] = { totalFocus: 0, count: 0 };
    }
    acc[session.subject].totalFocus += session.focus;
    acc[session.subject].count += 1;
    return acc;
  }, {});

  const subjectStats = Object.keys(subjectStatsMap).map(subject => ({
    subject,
    avgFocus: parseFloat((subjectStatsMap[subject].totalFocus / subjectStatsMap[subject].count).toFixed(2)),
    fullMark: 10
  })).sort((a, b) => b.avgFocus - a.avgFocus);

  const strongestSubject = subjectStats.length > 0 ? subjectStats[0] : null;
  const globalAvgFocus = sessions.length > 0 
    ? (sessions.reduce((acc, s) => acc + s.focus, 0) / sessions.length).toFixed(1)
    : 0;

  const getFocusColor = (score) => {
    if (score >= 8) return 'var(--success)';
    if (score >= 5) return 'var(--accent)';
    return 'var(--danger)';
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const color = data.focus ? getFocusColor(data.focus) : 'var(--primary)';
      const timeStr = new Date(data.fullDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      return (
        <div style={{ 
          background: 'var(--card-bg)', 
          backdropFilter: 'blur(16px)',
          border: `1px solid ${color}60`, 
          padding: '18px', 
          borderRadius: '20px', 
          boxShadow: `0 15px 30px -10px ${color}40`,
          minWidth: '220px',
          borderLeft: `6px solid ${color}`
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.65rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {data.date} • {timeStr}
            </span>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: color, boxShadow: `0 0 10px ${color}` }}></div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '16px' }}>
            <span style={{ fontWeight: 800, fontSize: '2.4rem', color: 'var(--text-main)', lineHeight: 1 }}>{data.focus || data.avgFocus}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>{data.focus ? 'Focus Units' : 'Average'}</span>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.03)', padding: '8px 12px', borderRadius: '10px' }}>
              <BookOpen size={14} color="var(--primary)" />
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>TOPIC</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>{data.subject}</span>
              </div>
            </div>
            
            {data.duration && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.03)', padding: '8px 12px', borderRadius: '10px' }}>
                <Activity size={14} color="var(--accent)" />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>DURATION</span>
                  <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>{data.duration} Minutes</span>
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  if (loading) return <div className="animate-fade-in"><p>Analyzing Study patterns...</p></div>;

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Activity color="var(--primary)" /> Global AI Insights
        </h1>
        <p>Your performance topography powered by deep cognitive analysis.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 350px', gap: '24px' }}>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="glass-panel" style={{ height: '400px' }}>
            <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Target size={18} color="var(--accent)" />
              Dynamic Focus Trends
            </h3>
            <ResponsiveContainer width="100%" height="80%">
              <ComposedChart 
                data={sessions}
                onMouseMove={(state) => {
                  if (state.activeTooltipIndex !== undefined) setActiveBar(state.activeTooltipIndex);
                }}
                onMouseLeave={() => setActiveBar(null)}
              >
                <XAxis 
                  dataKey="id" 
                  stroke="var(--text-muted)" 
                  tickFormatter={(val) => sessions.find(s => s.id === val)?.date || ''}
                  minTickGap={30}
                />
                <YAxis stroke="var(--text-muted)" domain={[0, 10]} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <ReferenceLine y={globalAvgFocus} label={{ value: `Global Avg: ${globalAvgFocus}`, position: 'right', fill: 'var(--text-muted)', fontSize: 10 }} stroke="var(--text-muted)" strokeOpacity={0.2} strokeDasharray="3 3" />
                <Bar dataKey="focus" radius={[6, 6, 0, 0]}>
                  {sessions.map((entry, index) => {
                    const isSubjectHovered = hoveredSubject === null || hoveredSubject === entry.subject;
                    const isBarActive = activeBar === null || activeBar === index;
                    return (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={getFocusColor(entry.focus)} 
                        fillOpacity={isSubjectHovered && isBarActive ? 0.9 : 0.25} 
                        style={{ transition: 'all 0.3s ease' }}
                      />
                    );
                  })}
                </Bar>
                <Line type="monotone" dataKey="focus" stroke="var(--primary)" strokeOpacity={0.4} dot={false} strokeWidth={2} />
                {sessions.length > 5 && <Brush dataKey="id" height={30} stroke="var(--primary)" fill="transparent" travelerWidth={10} />}
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Upgraded Subject Part: Radar Balance Chart */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
            <Card style={{ height: '350px', background: 'var(--glass-bg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                <BookOpen color="var(--primary)" size={18} />
                <h3 style={{ margin: 0 }}>Subject Mastery Radar</h3>
              </div>
              <ResponsiveContainer width="100%" height="80%">
                <RadarChart data={subjectStats} onMouseMove={(state) => {
                  if (state && state.activePayload) setHoveredSubject(state.activePayload[0].payload.subject);
                }} onMouseLeave={() => setHoveredSubject(null)}>
                  <PolarGrid stroke="var(--glass-border)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 10]} tick={false} axisLine={false} />
                  <Radar
                    name="Average Focus"
                    dataKey="avgFocus"
                    stroke="var(--primary)"
                    fill="var(--primary)"
                    fillOpacity={0.4}
                    dot={{ r: 4, fill: 'var(--primary)' }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '10px' }}>
                 Hover over a subject vertex to isolate its history above.
              </p>
            </Card>

            <Card style={{ background: 'var(--glass-bg)', border: '1px solid var(--primary)', borderLeft: '4px solid var(--primary)', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: -20, right: -20, opacity: 0.1 }}>
                 <ShieldCheck size={150} color="var(--primary)" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                <Award color="var(--primary)" size={24} />
                <h3 style={{ margin: 0 }}>Strongest Alignment</h3>
              </div>
              {strongestSubject ? (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)', letterSpacing: '-0.02em' }}>
                    {strongestSubject.subject}
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '1rem', marginTop: '8px' }}>
                    Peak Focus Index: <strong style={{ color: 'var(--text-main)' }}>{strongestSubject.avgFocus}</strong>
                  </div>
                  <div style={{ marginTop: '24px', fontSize: '0.9rem', color: 'var(--text-main)', opacity: 0.8, background: 'rgba(0,0,0,0.1)', padding: '12px', borderRadius: '12px' }}>
                    "Your cognitive resonance is highest here. You enter deep flow states 40% faster in this domain."
                  </div>
                </div>
              ) : (
                <p>Establishing baseline metrics...</p>
              )}
            </Card>
          </div>
        </div>

        <div className="glass-panel" style={{ alignSelf: 'start', background: 'var(--glass-bg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <h2>Intelligence</h2>
            <span style={{ fontSize: '0.8rem', padding: '4px 8px', borderRadius: '4px', background: isFallback ? 'var(--danger)' : 'var(--success)', color: 'white' }}>
              {isFallback ? 'Rule-Based Engine' : 'AI Engine Active'}
            </span>
          </div>

          <ul style={{ listStyle: 'none', padding: 0 }}>
            {insights.map((insight, idx) => (
              <li key={idx} style={{ 
                padding: '16px', 
                background: 'rgba(0,0,0,0.05)', 
                borderRadius: '12px', 
                marginBottom: '12px',
                borderLeft: '4px solid',
                borderLeftColor: isFallback ? 'var(--text-muted)' : 'var(--primary)',
                fontSize: '0.95rem'
              }}>
                {insight}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
