import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Users, GraduationCap, UserCheck, DollarSign,
  TrendingUp, ClipboardList,
  UserPlus, Calendar, CheckSquare, Edit3, CreditCard, Megaphone,
  FileText, Award
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import StatCard from '../../components/ui/StatCard';
import api from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';

const CHART_TOOLTIP = {
  contentStyle: { background:'var(--bg-elevated)', border:'1px solid var(--border)', borderRadius:'10px', color:'var(--txt-primary)', fontSize:'12px', fontFamily:'Outfit' },
  labelStyle: { color:'var(--txt-secondary)' },
};

const enrollmentData = [
  { month:'Jul', students:185 }, { month:'Aug', students:210 }, { month:'Sep', students:225 },
  { month:'Oct', students:238 }, { month:'Nov', students:242 }, { month:'Dec', students:248 },
  { month:'Jan', students:252 }, { month:'Feb', students:258 }, { month:'Mar', students:265 },
];

const revenueData = [
  { month:'Jul', collected:1250000, expected:1500000 }, { month:'Aug', collected:1380000, expected:1500000 },
  { month:'Sep', collected:1420000, expected:1500000 }, { month:'Oct', collected:1100000, expected:1500000 },
  { month:'Nov', collected:1350000, expected:1500000 }, { month:'Dec', collected:1480000, expected:1500000 },
  { month:'Jan', collected:1520000, expected:1600000 }, { month:'Feb', collected:1550000, expected:1600000 },
  { month:'Mar', collected:1680000, expected:1800000 },
];

const attendanceData = [
  { day:'Mon', present:94 }, { day:'Tue', present:91 }, { day:'Wed', present:93 },
  { day:'Thu', present:89 }, { day:'Fri', present:87 }, { day:'Sat', present:62 },
];

export default function AdminDashboard() {
  const { user } = useAuthStore();
  const { data: userStats } = useQuery({
    queryKey: ['user-stats'],
    queryFn: () => api.get('/users/stats/').then(r => r.data),
  });
  const { data: finSummary } = useQuery({
    queryKey: ['finance-summary'],
    queryFn: () => api.get('/finance/student-fees/summary/').then(r => r.data),
  });

  const totalUsers = userStats ? Object.values(userStats as Record<string, number>).reduce((a, b) => a + b, 0) : 0;
  const roleChart = [
    { name: 'Students', value: userStats?.student || 0, color: '#0EA5E9' },
    { name: 'Teachers', value: userStats?.teacher || 0, color: '#10B981' },
    { name: 'Admin',    value: userStats?.admin || 0,   color: '#6C63FF' },
  ];

  const greeting = () => {
    const h = new Date().getHours();
    return h < 12 ? 'Good Morning' : h < 18 ? 'Good Afternoon' : 'Good Evening';
  };

  const today = new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' });

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'1.5rem' }}>
      {/* Header */}
      <motion.div initial={{ opacity:0, y:-16 }} animate={{ opacity:1, y:0 }}>
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:'0.5rem' }}>
          <div>
            <h1 className="page-title" style={{ fontSize:'1.375rem' }}>
              {greeting()}, {user?.first_name || 'Admin'}
            </h1>
            <p className="page-subtitle">{today} — Institution overview</p>
          </div>
          <div className="badge badge-green" style={{ fontSize:'0.75rem', padding:'0.35rem 0.75rem' }}>
            <span style={{ width:6, height:6, borderRadius:'50%', background:'#22C55E', display:'inline-block' }} />
            System Active
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="stats-grid">
        <StatCard title="Total Users"        value={totalUsers}                icon={<Users size={19} />}       color="admin"   trend={{ value: 12 }} delay={0}   />
        <StatCard title="Students"           value={userStats?.student || 0}   icon={<GraduationCap size={19} />} color="student" trend={{ value: 8 }}  delay={0.05} />
        <StatCard title="Faculty"            value={userStats?.teacher || 0}   icon={<UserCheck size={19} />}   color="teacher" trend={{ value: 3 }}  delay={0.1}  />
        <StatCard
          title="Revenue Collected"
          value={finSummary ? `₹${(finSummary.total_collected / 100000).toFixed(1)}L` : '₹0'}
          icon={<DollarSign size={19} />}
          color="success"
          subtitle={finSummary ? `Outstanding: ₹${(finSummary.outstanding / 1000).toFixed(0)}K` : undefined}
          delay={0.15}
        />
      </div>

      {/* Charts row 1 */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(320px,1fr))', gap:'1.25rem' }}>
        {/* Enrollment trend */}
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }} className="card" style={{ padding:'1.25rem' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'1rem' }}>
            <TrendingUp size={15} style={{ color:'#818CF8' }} />
            <p style={{ fontSize:'0.8125rem', fontWeight:700, color:'var(--txt-primary)' }}>Student Enrollment Trend</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={enrollmentData}>
              <defs>
                <linearGradient id="enrollGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6C63FF" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#6C63FF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fill:'var(--txt-secondary)', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'var(--txt-secondary)', fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip {...CHART_TOOLTIP} />
              <Area type="monotone" dataKey="students" stroke="#6C63FF" strokeWidth={2.5} fill="url(#enrollGrad)" dot={{ fill:'#6C63FF', r:3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Role distribution */}
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.25 }} className="card" style={{ padding:'1.25rem' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'1rem' }}>
            <Users size={15} style={{ color:'#818CF8' }} />
            <p style={{ fontSize:'0.8125rem', fontWeight:700, color:'var(--txt-primary)' }}>User Distribution</p>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={roleChart} cx="50%" cy="50%" innerRadius={52} outerRadius={78} paddingAngle={3} dataKey="value">
                {roleChart.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip {...CHART_TOOLTIP} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display:'flex', justifyContent:'center', gap:'1rem', marginTop:'0.5rem' }}>
            {roleChart.map(r => (
              <span key={r.name} style={{ fontSize:'0.6875rem', color:'var(--txt-secondary)', display:'flex', alignItems:'center', gap:'0.375rem' }}>
                <span style={{ width:8, height:8, borderRadius:'50%', background:r.color, display:'inline-block' }} />
                {r.name} ({r.value})
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Charts row 2 */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(320px,1fr))', gap:'1.25rem' }}>
        {/* Revenue */}
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }} className="card" style={{ padding:'1.25rem' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'1rem' }}>
            <DollarSign size={15} style={{ color:'#22C55E' }} />
            <p style={{ fontSize:'0.8125rem', fontWeight:700, color:'var(--txt-primary)' }}>Revenue Overview (₹)</p>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fill:'var(--txt-secondary)', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'var(--txt-secondary)', fontSize:11 }} tickFormatter={(v:any) => `${v/100000}L`} axisLine={false} tickLine={false} />
              <Tooltip {...CHART_TOOLTIP} formatter={(v:any) => [`₹${Number(v).toLocaleString('en-IN')}`, '']} />
              <Legend wrapperStyle={{ fontSize:11, color:'var(--txt-secondary)' }} />
              <Bar dataKey="expected"  name="Expected"  fill="rgba(108,99,255,0.2)" radius={[4,4,0,0]} />
              <Bar dataKey="collected" name="Collected" fill="#22C55E" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Daily attendance */}
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.35 }} className="card" style={{ padding:'1.25rem' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'1rem' }}>
            <ClipboardList size={15} style={{ color:'#34D399' }} />
            <p style={{ fontSize:'0.8125rem', fontWeight:700, color:'var(--txt-primary)' }}>Weekly Attendance %</p>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={attendanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="day" tick={{ fill:'var(--txt-secondary)', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0,100]} tickFormatter={(v:any) => `${v}%`} tick={{ fill:'var(--txt-secondary)', fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip {...CHART_TOOLTIP} formatter={(v:any) => [`${v}%`, 'Attendance']} />
              <Bar dataKey="present" name="Attendance" fill="#10B981" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Quick actions */}
      <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.4 }}>
        <p className="section-label" style={{ marginBottom:'0.75rem' }}>Quick Actions</p>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:'0.75rem' }}>
          {[
            { label:'Add User',           icon:<UserPlus size={18} />, href:'/admin/users' },
            { label:'Manage Timetable',   icon:<Calendar size={18} />, href:'/admin/timetable' },
            { label:'Record Attendance',  icon:<CheckSquare size={18} />, href:'/admin/attendance' },
            { label:'Enter Exam Marks',   icon:<Edit3 size={18} />, href:'/admin/exams' },
            { label:'Generate Payslips',  icon:<CreditCard size={18} />, href:'/admin/payroll' },
            { label:'Post Announcement',  icon:<Megaphone size={18} />, href:'/admin/announcements' },
            { label:'View Certificates',  icon:<Award size={18} />, href:'/admin/certificates' },
            { label:'View Assignments',   icon:<FileText size={18} />, href:'/admin/assignments' },
          ].map((q, i) => (
            <motion.a key={q.label} href={q.href}
              initial={{ opacity:0, scale:0.96 }} animate={{ opacity:1, scale:1 }} transition={{ delay:0.45 + i*0.04 }}
              style={{
                display:'flex', alignItems:'center', gap:'0.75rem',
                padding:'0.875rem', borderRadius:'0.75rem',
                background:'var(--bg-elevated)', border:'1px solid var(--border)',
                color:'var(--txt-primary)', textDecoration:'none',
                fontSize:'0.8125rem', fontWeight:600, transition:'all 0.18s',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.background='var(--bg-hover)'; (e.currentTarget as HTMLAnchorElement).style.borderColor='var(--border-hover)'; (e.currentTarget as HTMLAnchorElement).style.transform='translateY(-1px)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.background='var(--bg-elevated)'; (e.currentTarget as HTMLAnchorElement).style.borderColor='var(--border)'; (e.currentTarget as HTMLAnchorElement).style.transform='translateY(0)'; }}
            >
              <span style={{ color: 'var(--txt-secondary)' }}>{q.icon}</span>
              {q.label}
            </motion.a>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
