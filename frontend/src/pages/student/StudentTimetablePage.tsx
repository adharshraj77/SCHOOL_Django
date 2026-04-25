import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import api from '../../lib/api';

const DAYS = ['monday','tuesday','wednesday','thursday','friday','saturday'] as const;

const DAY_COLORS: Record<string,string> = {
  monday:'rgba(108,99,255,0.15)', tuesday:'rgba(14,165,233,0.15)', wednesday:'rgba(16,185,129,0.15)',
  thursday:'rgba(245,158,11,0.15)', friday:'rgba(239,68,68,0.12)', saturday:'rgba(107,114,128,0.1)',
};
const DAY_BORDER: Record<string,string> = {
  monday:'rgba(108,99,255,0.3)', tuesday:'rgba(14,165,233,0.3)', wednesday:'rgba(16,185,129,0.3)',
  thursday:'rgba(245,158,11,0.3)', friday:'rgba(239,68,68,0.25)', saturday:'rgba(107,114,128,0.2)',
};

export default function StudentTimetablePage() {

  const { data, isLoading } = useQuery({
    queryKey: ['student-timetable'],
    queryFn: () => api.get('/academics/timetable/').then(r => r.data),
  });

  const slots = data?.results || data || [];

  // Group by day
  const grouped: Record<string, any[]> = {};
  DAYS.forEach(d => grouped[d] = []);
  slots.forEach((s: any) => {
    if (grouped[s.day]) grouped[s.day].push(s);
  });
  Object.values(grouped).forEach(arr => arr.sort((a: any, b: any) => a.start_time.localeCompare(b.start_time)));

  const todayIdx = new Date().getDay(); // 0=Sun
  const todayName = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'][todayIdx];

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'1.5rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title"><Clock size={20} style={{ color:'#0EA5E9' }} /> My Timetable</h1>
          <p className="page-subtitle">Your weekly class schedule</p>
        </div>
      </div>

      {isLoading ? (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:'1rem' }}>
          {[...Array(6)].map((_,i) => <div key={i} className="skeleton" style={{ height:'180px', borderRadius:'0.75rem' }} />)}
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:'1rem' }}>
          {DAYS.map((day, di) => (
            <motion.div key={day}
              initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:di*0.05 }}
              className="card" style={{
                padding:'0',
                overflow:'hidden',
                border: todayName===day ? `1.5px solid var(--accent)` : '1px solid var(--border)',
                boxShadow: todayName===day ? '0 0 20px rgba(108,99,255,0.15)' : 'var(--shadow-card)',
              }}>
              {/* Day header */}
              <div style={{
                padding:'0.75rem 1rem',
                background: DAY_COLORS[day],
                borderBottom:`1px solid ${DAY_BORDER[day]}`,
                display:'flex', alignItems:'center', justifyContent:'space-between',
              }}>
                <span style={{ fontSize:'0.8125rem', fontWeight:700, color:'var(--txt-primary)' }}>
                  {day.charAt(0).toUpperCase() + day.slice(1)}
                </span>
                {todayName===day && <span className="badge badge-purple" style={{ fontSize:'0.6rem' }}>Today</span>}
                <span style={{ fontSize:'0.7rem', color:'var(--txt-muted)' }}>
                  {grouped[day].length} {grouped[day].length===1?'class':'classes'}
                </span>
              </div>

              {/* Slots */}
              <div style={{ padding:'0.5rem', display:'flex', flexDirection:'column', gap:'0.5rem', minHeight:'120px' }}>
                {grouped[day].length === 0 ? (
                  <p style={{ fontSize:'0.75rem', color:'var(--txt-muted)', textAlign:'center', padding:'2rem 0.5rem' }}>No classes</p>
                ) : (
                  grouped[day].map((s: any, si: number) => (
                    <div key={si} style={{
                      padding:'0.625rem 0.75rem',
                      background:'var(--bg-elevated)',
                      borderRadius:'0.5rem',
                      borderLeft:`3px solid ${DAY_BORDER[day]}`,
                    }}>
                      <p style={{ fontSize:'0.75rem', fontWeight:700, color:'var(--txt-primary)', marginBottom:'0.15rem' }}>
                        {s.class_subject_name || s.subject_name || '—'}
                      </p>
                      <p style={{ fontSize:'0.6875rem', color:'var(--txt-secondary)' }}>
                        {s.start_time?.slice(0,5)} — {s.end_time?.slice(0,5)}
                      </p>
                      {s.room && <p style={{ fontSize:'0.625rem', color:'var(--txt-muted)', marginTop:'0.15rem' }}>{s.room}</p>}
                      {s.teacher_name && <p style={{ fontSize:'0.625rem', color:'var(--txt-muted)' }}>{s.teacher_name}</p>}
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
