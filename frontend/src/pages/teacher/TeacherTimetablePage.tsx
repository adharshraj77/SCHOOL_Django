import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import api from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';

const DAYS = ['monday','tuesday','wednesday','thursday','friday','saturday'] as const;
const DAY_COLORS: Record<string,string> = {
  monday:'rgba(16,185,129,0.12)', tuesday:'rgba(14,165,233,0.12)', wednesday:'rgba(108,99,255,0.12)',
  thursday:'rgba(245,158,11,0.12)', friday:'rgba(239,68,68,0.10)', saturday:'rgba(107,114,128,0.08)',
};
const DAY_BORDER: Record<string,string> = {
  monday:'rgba(16,185,129,0.30)', tuesday:'rgba(14,165,233,0.30)', wednesday:'rgba(108,99,255,0.30)',
  thursday:'rgba(245,158,11,0.30)', friday:'rgba(239,68,68,0.25)', saturday:'rgba(107,114,128,0.2)',
};

export default function TeacherTimetablePage() {
  const { user } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ['teacher-timetable'],
    queryFn: () => api.get('/academics/timetable/', { params: { teacher: user?.id } }).then(r => r.data),
  });

  const slots = data?.results || data || [];
  const grouped: Record<string, any[]> = {};
  DAYS.forEach(d => grouped[d] = []);
  slots.forEach((s: any) => { if (grouped[s.day]) grouped[s.day].push(s); });
  Object.values(grouped).forEach(arr => arr.sort((a: any, b: any) => a.start_time.localeCompare(b.start_time)));

  const todayIdx = new Date().getDay();
  const todayName = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'][todayIdx];
  const totalClasses = slots.length;

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'1.5rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title"><Clock size={20} style={{ color:'#10B981' }} /> My Teaching Schedule</h1>
          <p className="page-subtitle">{totalClasses} classes across the week</p>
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
                padding:'0', overflow:'hidden',
                border: todayName===day ? '1.5px solid #10B981' : '1px solid var(--border)',
                boxShadow: todayName===day ? '0 0 20px rgba(16,185,129,0.15)' : 'var(--shadow-card)',
              }}>
              <div style={{
                padding:'0.75rem 1rem', background: DAY_COLORS[day],
                borderBottom:`1px solid ${DAY_BORDER[day]}`,
                display:'flex', alignItems:'center', justifyContent:'space-between',
              }}>
                <span style={{ fontSize:'0.8125rem', fontWeight:700, color:'var(--txt-primary)' }}>
                  {day.charAt(0).toUpperCase() + day.slice(1)}
                </span>
                {todayName===day && <span className="badge badge-green" style={{ fontSize:'0.6rem' }}>Today</span>}
                <span style={{ fontSize:'0.7rem', color:'var(--txt-muted)' }}>{grouped[day].length} classes</span>
              </div>

              <div style={{ padding:'0.5rem', display:'flex', flexDirection:'column', gap:'0.5rem', minHeight:'120px' }}>
                {grouped[day].length === 0 ? (
                  <p style={{ fontSize:'0.75rem', color:'var(--txt-muted)', textAlign:'center', padding:'2rem 0.5rem' }}>Free</p>
                ) : (
                  grouped[day].map((s: any, si: number) => (
                    <div key={si} style={{
                      padding:'0.625rem 0.75rem', background:'var(--bg-elevated)',
                      borderRadius:'0.5rem', borderLeft:`3px solid ${DAY_BORDER[day]}`,
                    }}>
                      <p style={{ fontSize:'0.75rem', fontWeight:700, color:'var(--txt-primary)', marginBottom:'0.15rem' }}>
                        {s.class_subject_name || '—'}
                      </p>
                      <p style={{ fontSize:'0.6875rem', color:'var(--txt-secondary)' }}>
                        {s.start_time?.slice(0,5)} — {s.end_time?.slice(0,5)}
                      </p>
                      <div style={{ display:'flex', gap:'0.5rem', marginTop:'0.25rem' }}>
                        {s.room && <span style={{ fontSize:'0.625rem', color:'var(--txt-muted)' }}>{s.room}</span>}
                        {s.section_name && <span style={{ fontSize:'0.625rem', color:'var(--txt-muted)' }}>Sec: {s.section_name}</span>}
                      </div>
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
