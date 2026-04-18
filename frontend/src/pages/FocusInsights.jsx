import { useState, useEffect, useMemo } from 'react';
import { 
  XAxis, YAxis, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Cell, CartesianGrid, ReferenceLine, ComposedChart, Line, Area
} from 'recharts';
import api from '../api';
import Card from '../components/Card';
import { RefreshCw, Zap, BookOpen, Layers, Flame, Activity } from 'lucide-react';

// Enhanced Tab Button
function TabButton({ active, onClick, icon, label, score = 0, color }) {
  return (
    <button 
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '10px 20px',
        borderRadius: '12px',
        border: active ? `2px solid ${color}` : '1px solid var(--glass-border)',
        background: active ? `${color}20` : 'rgba(0,0,0,0.05)',
        color: active ? color : 'var(--text-main)',
        cursor: 'pointer',
        fontSize: '0.95rem',
        fontWeight: 600,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        whiteSpace: 'nowrap',
        boxShadow: active ? `0 0 15px ${color}30` : 'none'
      }}
    >
      {icon}
      <span>{label}</span>
      <span style={{ 
        fontSize: '0.75rem', 
        padding: '2px 8px', 
        borderRadius: '6px', 
        background: active ? color : 'rgba(0,0,0,0.1)', 
        color: active ? '#fff' : 'var(--text-muted)',
        marginLeft: '4px'
      }}>
        {score}
      </span>
    </button>
  );
}

export default function FocusInsightsPage() {
  const [data, setData] = useState({ 
    heatmap: [], 
    subjectTrends: [], 
    currentStreak: 0, 
    bestTime: '',
    summary: { all: 0, deepwork: 0, revision: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [activeSubject, setActiveSubject] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/focus-analysis?type=${filterType}`);
        if (isMounted && res.data?.success) {
          setData(res.data.data || {});
        }
      } catch (err) {
        console.error("API Error in FocusInsights:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadData();
    return () => { isMounted = false; };
  }, [filterType]);

  // Safe configuration lookup
  const currentConfig = useMemo(() => {
    const config = {
      'deep work': { color: '#8b5cf6', icon: <Zap size={18} />, label: 'Deep Work', score: data?.summary?.deepwork || 0 },
      'revision': { color: '#10b981', icon: <BookOpen size={18} />, label: 'Revision', score: data?.summary?.revision || 0 },
      'all': { color: '#6366f1', icon: <Activity size={18} />, label: 'All Time', score: data?.summary?.all || 0 }
    };
    return config[filterType] || config['all'];
  }, [filterType, data?.summary]);

  // Robust calculation of average focus for reference line
  const avgFocusValue = useMemo(() => {
    if (!data?.heatmap?.length) return 0;
    const total = data.heatmap.reduce((sum, item) => sum + (Number(item.avgFocus) || 0), 0);
    return Number((total / data.heatmap.length).toFixed(1));
  }, [data?.heatmap]);

  const getFocusColor = (score) => {
    if (score >= 8) return '#10b981';
    if (score >= 5) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '24px' }}>
        <div>
           <h1 style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
             <Layers color={currentConfig.color} size={32} style={{ transition: 'color 0.4s' }} />
             Focus Topography
           </h1>
           <p>Heatmaps and mastery trends filtered by session intent.</p>
        </div>
        
        <div style={{ 
          display: 'flex', 
          padding: '6px', 
          background: 'rgba(0,0,0,0.05)',
          borderRadius: '16px',
          gap: '10px',
          border: '1px solid var(--glass-border)'
        }}>
           <TabButton 
             active={filterType === 'all'} 
             onClick={() => setFilterType('all')} 
             icon={<Activity size={18} />} 
             label="All Time" 
             score={data?.summary?.all}
             color="#6366f1"
           />
           <TabButton 
             active={filterType === 'deep work'} 
             onClick={() => setFilterType('deep work')} 
             icon={<Zap size={18} />} 
             label="Deep Work" 
             score={data?.summary?.deepwork}
             color="#8b5cf6"
           />
           <TabButton 
             active={filterType === 'revision'} 
             onClick={() => setFilterType('revision')} 
             icon={<BookOpen size={18} />} 
             label="Revision" 
             score={data?.summary?.revision}
             color="#10b981"
           />
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '24px' }}>
        <Card style={{ position: 'relative', overflow: 'hidden', borderTop: `4px solid ${currentConfig.color}`, transition: 'border-color 0.4s' }}>
           <div style={{ position: 'absolute', top: -10, right: -10, opacity: 0.1 }}>
             <Flame size={120} color={currentConfig.color} />
           </div>
           {loading && <div style={{ position: 'absolute', top: 16, right: 16 }}><RefreshCw className="animate-spin text-muted" size={20} /></div>}
           <h3>Consistency Streak</h3>
           <div style={{ fontSize: '3.5rem', fontWeight: 'bold', color: currentConfig.color, marginTop: '8px' }}>
              {data?.currentStreak || 0} <small style={{ fontSize: '1.2rem', fontWeight: 500 }}>Days</small>
           </div>
           <p>Your continuous learning chain.</p>
        </Card>

        <Card style={{ position: 'relative', overflow: 'hidden', borderTop: `4px solid ${currentConfig.color}`, transition: 'border-color 0.4s' }}>
           <div style={{ position: 'absolute', top: -10, right: -10, opacity: 0.1 }}>
             <Zap size={120} color={currentConfig.color} />
           </div>
           {loading && <div style={{ position: 'absolute', top: 16, right: 16 }}><RefreshCw className="animate-spin text-muted" size={20} /></div>}
           <h3>Peak Productivity</h3>
           <div style={{ fontSize: '3.5rem', fontWeight: 'bold', color: currentConfig.color, marginTop: '8px' }}>
              {data?.bestTime || 'N/A'}
           </div>
           <p>Optimized focus window.</p>
        </Card>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <Card style={{ height: '420px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
             <div>
               <h3>Time Productivity Heatmap</h3>
               <p style={{ fontSize: '0.85rem' }}>Average focus levels during <b>{currentConfig.label}</b> sessions.</p>
             </div>
             {avgFocusValue > 0 && <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Baseline Avg</span>
                <div style={{ fontWeight: 'bold', fontSize: '1.2rem', color: currentConfig.color }}>{avgFocusValue}</div>
             </div>}
          </div>
          <ResponsiveContainer width="100%" height="80%">
            <ComposedChart data={[...(data?.heatmap || [])].sort((a,b) => (a.hour || 0) - (b.hour || 0))}>
              <defs>
                <linearGradient id="colorFocus" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={currentConfig.color} stopOpacity={0.6}/>
                  <stop offset="95%" stopColor={currentConfig.color} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--glass-border)" />
              <XAxis dataKey="hour" stroke="var(--text-muted)" tickFormatter={tick => `${tick}:00`} />
              <YAxis stroke="var(--text-muted)" domain={[0, 10]} />
              <Tooltip 
                contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--glass-border)', borderRadius: '12px' }} 
              />
              <ReferenceLine y={avgFocusValue} stroke={currentConfig.color} strokeOpacity={0.3} strokeDasharray="3 3" />
              <Area type="monotone" dataKey="avgFocus" stroke={currentConfig.color} strokeWidth={3} fillOpacity={1} fill="url(#colorFocus)" />
              <Line type="monotone" dataKey="avgFocus" stroke={currentConfig.color} dot={{ r: 4, fill: currentConfig.color, stroke: 'var(--card-bg)' }} />
            </ComposedChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ height: '420px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div>
              <h3>Subject Mastery Focus</h3>
              <p style={{ fontSize: '0.85rem' }}>Comparing efficiency by topic for {currentConfig.label}.</p>
            </div>
            {activeSubject && (
              <button onClick={() => setActiveSubject(null)} className="btn btn-secondary" style={{ padding: '4px 12px', fontSize: '0.75rem' }}>
                Clear Focus: {activeSubject}
              </button>
            )}
          </div>
          <ResponsiveContainer width="100%" height="80%">
            <BarChart data={data?.subjectTrends || []} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--glass-border)" />
              <XAxis type="number" domain={[0, 10]} stroke="var(--text-muted)" />
              <YAxis dataKey="name" type="category" stroke="var(--text-muted)" width={120} tick={{ fontSize: 12 }} />
              <Tooltip 
                 cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                 contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--glass-border)', borderRadius: '12px' }} 
              />
              <Bar dataKey="avgFocus" radius={[0, 6, 6, 0]} onClick={(d) => setActiveSubject(d.name)} style={{ cursor: 'pointer' }}>
                {(data?.subjectTrends || []).map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={activeSubject === entry.name ? currentConfig.color : getFocusColor(entry.avgFocus)} 
                    fillOpacity={activeSubject && activeSubject !== entry.name ? 0.3 : 0.8}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}
