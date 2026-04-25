import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  trend?: { value: number; label?: string };
  color?: 'admin' | 'teacher' | 'student' | 'success' | 'warning' | 'danger';
  delay?: number;
}

const palettes = {
  admin:   { iconBg:'rgba(99,102,241,0.15)',   iconColor:'#818CF8', borderColor:'rgba(99,102,241,0.20)',   glow:'rgba(99,102,241,0.06)'   },
  teacher: { iconBg:'rgba(16,185,129,0.15)',   iconColor:'#34D399', borderColor:'rgba(16,185,129,0.20)',   glow:'rgba(16,185,129,0.06)'   },
  student: { iconBg:'rgba(14,165,233,0.15)',   iconColor:'#38BDF8', borderColor:'rgba(14,165,233,0.20)',   glow:'rgba(14,165,233,0.06)'   },
  success: { iconBg:'rgba(34,197,94,0.15)',    iconColor:'#22C55E', borderColor:'rgba(34,197,94,0.20)',    glow:'rgba(34,197,94,0.05)'    },
  warning: { iconBg:'rgba(245,158,11,0.15)',   iconColor:'#F59E0B', borderColor:'rgba(245,158,11,0.20)',   glow:'rgba(245,158,11,0.05)'   },
  danger:  { iconBg:'rgba(239,68,68,0.15)',    iconColor:'#EF4444', borderColor:'rgba(239,68,68,0.20)',    glow:'rgba(239,68,68,0.05)'    },
};

export default function StatCard({ title, value, subtitle, icon, trend, color = 'admin', delay = 0 }: StatCardProps) {
  const p = palettes[color];
  const positive = !trend || trend.value >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: 'easeOut' }}
      className="relative overflow-hidden group"
      style={{
        background: 'var(--bg-card)',
        border: `1px solid ${p.borderColor}`,
        borderRadius: '1rem',
        boxShadow: 'var(--shadow-card)',
        backdropFilter: 'blur(20px)',
        padding: '1.25rem',
        transition: 'transform 0.2s, box-shadow 0.2s',
        cursor: 'default',
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform='translateY(-2px)'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform='translateY(0)'; }}
    >
      {/* Ambient glow on hover */}
      <div style={{
        position:'absolute', inset:0, background:p.glow,
        opacity:0, transition:'opacity 0.3s', pointerEvents:'none',
      }}
        className="group-hover:opacity-100" />

      <div style={{ position:'relative' }}>
        {/* Icon + trend row */}
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:'1rem' }}>
          <div style={{
            width:'2.25rem', height:'2.25rem', borderRadius:'0.625rem',
            background: p.iconBg, color: p.iconColor,
            display:'flex', alignItems:'center', justifyContent:'center',
          }}>
            {icon}
          </div>
          {trend && (
            <span className={positive ? 'badge badge-green' : 'badge badge-red'}>
              {positive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
              {positive ? '+' : ''}{trend.value}%
            </span>
          )}
        </div>

        {/* Value */}
        <p style={{ fontSize:'1.625rem', fontWeight:800, color:'var(--txt-primary)', lineHeight:1, letterSpacing:'-0.02em', marginBottom:'0.3rem' }}>
          {value}
        </p>
        <p style={{ fontSize:'0.8rem', fontWeight:500, color:'var(--txt-secondary)' }}>{title}</p>
        {subtitle && <p style={{ fontSize:'0.7125rem', color:'var(--txt-muted)', marginTop:'0.25rem' }}>{subtitle}</p>}
      </div>
    </motion.div>
  );
}
