import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  BookOpen, CalendarCheck, FileText, ClipboardList,
  Clock, TrendingUp, GraduationCap,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import StatCard from '../../components/ui/StatCard';
import api from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import DataTable from '../../components/ui/DataTable';

const CHART_TOOLTIP = {
  contentStyle: { background:'var(--bg-elevated)',border:'1px solid var(--border)',borderRadius:'10px',color:'var(--txt-primary)',fontSize:'12px',fontFamily:'Outfit' },
};

const weekData = [
  { day:'Mon', classes:5 },{ day:'Tue', classes:4 },{ day:'Wed', classes:6 },
  { day:'Thu', classes:4 },{ day:'Fri', classes:5 },{ day:'Sat', classes:2 },
];

const subjectAttData = [
  { subject:'Math',    rate:92 },{ subject:'Physics', rate:87 },
  { subject:'Chem',   rate:95 },{ subject:'English', rate:78 },
  { subject:'CS',     rate:90 },
];

const recentSubmissions = [
  { id:1, student:'Aarav Shah',   assignment:'Linear Equations Practice Set', submitted_at:'2026-04-22', marks_obtained:88, max_marks:100 },
  { id:2, student:'Diya Nair',    assignment:'Newton\'s Laws Essay',          submitted_at:'2026-04-21', marks_obtained:75, max_marks:100 },
  { id:3, student:'Rohan Singh',  assignment:'Linear Equations Practice Set', submitted_at:'2026-04-22', marks_obtained:92, max_marks:100 },
  { id:4, student:'Vivaan Mehta', assignment:'Chemical Bonding Worksheet',    submitted_at:'2026-04-20', marks_obtained:68, max_marks:100 },
  { id:5, student:'Aditi Reddy',  assignment:'Python Programming Lab',       submitted_at:'2026-04-23', marks_obtained:95, max_marks:100 },
];

export default function TeacherDashboard() {
  const { user } = useAuthStore();
  const { data: assignments } = useQuery({ queryKey:['teacher-assignments'], queryFn:()=>api.get('/assignments/assignments/').then(r=>r.data) });
  const { data: sessions }    = useQuery({ queryKey:['teacher-sessions'],    queryFn:()=>api.get('/attendance/sessions/').then(r=>r.data) });
  const { data: exams }       = useQuery({ queryKey:['teacher-my-exams'],    queryFn:()=>api.get('/exams/exams/').then(r=>r.data) });
  const { data: classes }     = useQuery({ queryKey:['teacher-classes-dash'],queryFn:()=>api.get('/academics/class-subjects/').then(r=>r.data).catch(()=>null) });

  const assigList  = assignments?.results || assignments || [];
  const sessList   = sessions?.results    || sessions    || [];
  const examList   = exams?.results       || exams       || [];
  const classList  = classes?.results     || classes     || [];

  const greeting = () => { const h=new Date().getHours(); return h<12?'Good Morning':h<18?'Good Afternoon':'Good Evening'; };
  const today = new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' });

  const submCols = [
    { key:'student', header:'Student', render:(s:any)=>(
      <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
        <div style={{ width:'1.75rem', height:'1.75rem', borderRadius:'50%', background:'linear-gradient(135deg,#059669,#0891B2)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontSize:'0.625rem', fontWeight:700, flexShrink:0 }}>
          {s.student.split(' ').map((n:string)=>n[0]).join('')}
        </div>
        <span style={{ fontSize:'0.8125rem',fontWeight:600,color:'var(--txt-primary)' }}>{s.student}</span>
      </div>
    ) },
    { key:'assignment', header:'Assignment', render:(s:any)=><span style={{ fontSize:'0.8rem',color:'var(--txt-secondary)' }}>{s.assignment}</span> },
    { key:'submitted_at', header:'Submitted', render:(s:any)=><span style={{ fontSize:'0.8rem',color:'var(--txt-muted)' }}>{new Date(s.submitted_at).toLocaleDateString('en-IN')}</span> },
    { key:'marks_obtained', header:'Score', render:(s:any)=>{
      const pct=s.marks_obtained/s.max_marks*100;
      return <span className={pct>=75?'badge badge-green':pct>=50?'badge badge-yellow':'badge badge-red'}>
        {s.marks_obtained}/{s.max_marks}
      </span>;
    }},
  ];

  return (
    <div style={{ display:'flex',flexDirection:'column',gap:'1.5rem' }}>
      <motion.div initial={{ opacity:0,y:-16 }} animate={{ opacity:1,y:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
          <h1 className="page-title">{greeting()}, {user?.first_name}!</h1>
          <GraduationCap size={20} style={{ color:'#10B981' }} />
        </div>
        <p className="page-subtitle">{today} — Your teaching overview</p>
      </motion.div>

      <div className="stats-grid">
        <StatCard title="My Classes"         value={classList.length}  icon={<BookOpen size={18}/>}      color="teacher" delay={0}    />
        <StatCard title="Active Assignments" value={assigList.length}  icon={<FileText size={18}/>}      color="admin"   delay={0.05} />
        <StatCard title="Attendance Sessions"value={sessList.length}   icon={<CalendarCheck size={18}/>} color="student" delay={0.1}  />
        <StatCard title="Upcoming Exams"     value={examList.length}   icon={<ClipboardList size={18}/>} color="warning" delay={0.15} />
      </div>

      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(320px,1fr))',gap:'1.25rem' }}>
        {/* Weekly load */}
        <motion.div initial={{ opacity:0,y:20 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.2 }} className="card" style={{ padding:'1.25rem' }}>
          <div style={{ display:'flex',alignItems:'center',gap:'0.5rem',marginBottom:'1rem' }}>
            <Clock size={15} style={{ color:'#34D399' }} />
            <p style={{ fontSize:'0.8125rem',fontWeight:700,color:'var(--txt-primary)' }}>Weekly Class Load</p>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weekData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="day" tick={{ fill:'var(--txt-secondary)',fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'var(--txt-secondary)',fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip {...CHART_TOOLTIP} />
              <Bar dataKey="classes" fill="#10B981" radius={[6,6,0,0]} name="Classes" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Attendance by subject */}
        <motion.div initial={{ opacity:0,y:20 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.25 }} className="card" style={{ padding:'1.25rem' }}>
          <div style={{ display:'flex',alignItems:'center',gap:'0.5rem',marginBottom:'1rem' }}>
            <TrendingUp size={15} style={{ color:'#34D399' }} />
            <p style={{ fontSize:'0.8125rem',fontWeight:700,color:'var(--txt-primary)' }}>Attendance by Subject</p>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={subjectAttData}>
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill:'var(--txt-secondary)',fontSize:11 }} />
              <PolarRadiusAxis domain={[0,100]} tick={{ fill:'var(--txt-muted)',fontSize:10 }} />
              <Radar name="Attendance" dataKey="rate" stroke="#10B981" fill="#10B981" fillOpacity={0.25} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Recent submissions */}
      <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.3 }}>
        <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'0.75rem' }}>
          <p className="section-label">Recent Assignment Submissions</p>
          <a href="/teacher/assignments" style={{ fontSize:'0.75rem',color:'var(--accent)',fontWeight:600,textDecoration:'none' }}>View All →</a>
        </div>
        <DataTable columns={submCols} data={recentSubmissions} isLoading={false} emptyMessage="No recent submissions" />
      </motion.div>
    </div>
  );
}
