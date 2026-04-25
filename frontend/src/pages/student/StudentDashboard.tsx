import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  CalendarCheck, ClipboardList, DollarSign, BookOpen, FileText,
  Award, Megaphone, Calendar, Star
} from 'lucide-react';
import {
  RadialBarChart, RadialBar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';
import StatCard from '../../components/ui/StatCard';
import DataTable from '../../components/ui/DataTable';
import api from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';

const CHART_TOOLTIP = {
  contentStyle: { background:'var(--bg-elevated)',border:'1px solid var(--border)',borderRadius:'10px',color:'var(--txt-primary)',fontSize:'12px',fontFamily:'Outfit' },
};

const subjectPerf = [
  { subject:'Mathematics', score:88 },{ subject:'Physics', score:75 },
  { subject:'Chemistry', score:92 },{ subject:'English', score:82 },{ subject:'Hindi', score:70 },
];

export default function StudentDashboard() {
  const { user } = useAuthStore();
  const { data: attSummary } = useQuery({ queryKey:['student-att-summary'], queryFn:()=>api.get('/attendance/sessions/summary/').then(r=>r.data).catch(()=>({ percentage:0, present:0, absent:0, total_sessions:0 })) });
  const { data: assignments } = useQuery({ queryKey:['student-assignments'],  queryFn:()=>api.get('/assignments/assignments/').then(r=>r.data).catch(()=>({ results:[] })) });
  const { data: fees }        = useQuery({ queryKey:['student-fees-summary'], queryFn:()=>api.get('/finance/student-fees/').then(r=>r.data).catch(()=>({ results:[] })) });
  const { data: exams }       = useQuery({ queryKey:['student-exam-count'],   queryFn:()=>api.get('/exams/exams/').then(r=>r.data).catch(()=>({ results:[] })) });
  const { data: announcements } = useQuery({ queryKey:['student-announcements'], queryFn:()=>api.get('/communication/announcements/').then(r=>r.data).catch(()=>({ results:[] })) });

  const attPct = attSummary?.percentage || 0;
  const assigList = assignments?.results || assignments || [];
  const feeList   = fees?.results        || fees        || [];
  const examList  = exams?.results       || exams       || [];
  const annList   = announcements?.results || announcements || [];

  const totalFees  = feeList.reduce((s:number,f:any)=>s+parseFloat(f.net_amount||0),0);
  const paidFees   = feeList.reduce((s:number,f:any)=>s+parseFloat(f.paid_amount||0),0);

  const radialData = [{ name:'Attendance', value:attPct, fill: attPct>=75?'#22C55E':'#EF4444' }];

  const greeting = () => { const h=new Date().getHours(); return h<12?'Good Morning':h<18?'Good Afternoon':'Good Evening'; };
  const today = new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' });

  const pending = assigList.filter((a:any)=>new Date(a.due_date)>=new Date());

  const pendCols = [
    { key:'title', header:'Assignment', render:(a:any)=>(
      <div>
        <p style={{ fontSize:'0.8125rem',fontWeight:600,color:'var(--txt-primary)' }}>{a.title}</p>
        <p style={{ fontSize:'0.7rem',color:'var(--txt-muted)' }}>{a.class_subject_name||'—'}</p>
      </div>) },
    { key:'due_date', header:'Due', render:(a:any)=>{
      const due=new Date(a.due_date);
      const daysLeft=Math.ceil((due.getTime()-Date.now())/86400000);
      return (<div>
        <p style={{ fontSize:'0.8rem',color:'var(--txt-primary)',fontWeight:500 }}>{due.toLocaleDateString('en-IN')}</p>
        <p style={{ fontSize:'0.7rem',color:daysLeft<=2?'var(--danger)':'var(--txt-muted)' }}>{daysLeft>0?`${daysLeft}d left`:'Due today'}</p>
      </div>);
    }},
    { key:'max_marks', header:'Marks', render:(a:any)=><span className="badge badge-purple">{a.max_marks} pts</span> },
  ];

  const annIcons = [
    <Megaphone size={18} style={{ color:'#6C63FF' }} />,
    <Calendar size={18} style={{ color:'#10B981' }} />,
    <BookOpen size={18} style={{ color:'#0EA5E9' }} />,
  ];

  return (
    <div style={{ display:'flex',flexDirection:'column',gap:'1.5rem' }}>
      <motion.div initial={{ opacity:0,y:-16 }} animate={{ opacity:1,y:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
          <h1 className="page-title">{greeting()}, {user?.first_name}!</h1>
          {attPct>=75 ? <Star size={20} style={{ color:'#F59E0B' }} /> : <BookOpen size={20} style={{ color:'#0EA5E9' }} />}
        </div>
        <p className="page-subtitle">{today} — Your academic overview</p>
      </motion.div>

      {/* Stats */}
      <div className="stats-grid">
        <StatCard title="Attendance"       value={`${attPct}%`}   icon={<CalendarCheck size={18}/>} color={attPct>=75?'success':'danger'} subtitle={`${attSummary?.present||0}/${attSummary?.total_sessions||0} sessions`} delay={0} />
        <StatCard title="Assignments"      value={assigList.length} icon={<FileText size={18}/>}     color="student" delay={0.05} />
        <StatCard title="Fees Paid"        value={`₹${(paidFees/1000).toFixed(0)}K`} icon={<DollarSign size={18}/>} color="success" subtitle={`of ₹${(totalFees/1000).toFixed(0)}K total`} delay={0.1} />
        <StatCard title="Enrolled Exams"   value={examList.length} icon={<ClipboardList size={18}/>} color="admin" delay={0.15} />
      </div>

      {/* Main widgets */}
      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))',gap:'1.25rem' }}>
        {/* Attendance ring */}
        <motion.div initial={{ opacity:0,scale:0.95 }} animate={{ opacity:1,scale:1 }} transition={{ delay:0.2 }}
          className="card" style={{ padding:'1.25rem',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center' }}>
          <p style={{ fontSize:'0.6875rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'0.1em',color:'var(--txt-muted)',marginBottom:'0.875rem' }}>Overall Attendance</p>
          <div style={{ position:'relative',width:140,height:140 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart cx="50%" cy="50%" innerRadius="65%" outerRadius="90%" barSize={10} data={radialData} startAngle={90} endAngle={-270}>
                <RadialBar dataKey="value" cornerRadius={8} background={{ fill:'var(--bg-elevated)' }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div style={{ position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column' }}>
              <p style={{ fontSize:'1.75rem',fontWeight:900,color:'var(--txt-primary)',lineHeight:1 }}>{attPct}%</p>
            </div>
          </div>
          <p style={{ fontSize:'0.75rem',fontWeight:600,marginTop:'0.875rem',color:attPct>=75?'var(--success)':'var(--danger)' }}>
            {attPct>=75?'Exam Eligible':'Below Minimum (75%)'}
          </p>
        </motion.div>

        {/* Subject performance */}
        <motion.div initial={{ opacity:0,y:20 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.25 }}
          className="card" style={{ padding:'1.25rem' }}>
          <div style={{ display:'flex',alignItems:'center',gap:'0.5rem',marginBottom:'1rem' }}>
            <Award size={15} style={{ color:'#38BDF8' }} />
            <p style={{ fontSize:'0.8125rem',fontWeight:700,color:'var(--txt-primary)' }}>Subject Performance</p>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={subjectPerf} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
              <XAxis type="number" domain={[0,100]} tick={{ fill:'var(--txt-secondary)',fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={(v:any)=>`${v}%`} />
              <YAxis dataKey="subject" type="category" tick={{ fill:'var(--txt-secondary)',fontSize:11 }} axisLine={false} tickLine={false} width={80} />
              <Tooltip {...CHART_TOOLTIP} formatter={(v:any)=>[`${v}%`,'Score']} />
              <Bar dataKey="score" fill="#0EA5E9" radius={[0,6,6,0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Pending assignments */}
      <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.3 }}>
        <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'0.75rem' }}>
          <p className="section-label">Pending Assignments</p>
          <a href="/student/assignments" style={{ fontSize:'0.75rem',color:'var(--accent)',fontWeight:600,textDecoration:'none' }}>View All →</a>
        </div>
        <DataTable columns={pendCols} data={pending.slice(0,5)} isLoading={false} emptyMessage="No pending assignments — you're all caught up!" />
      </motion.div>

      {/* Announcements — fetched from API */}
      <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.35 }}>
        <p className="section-label" style={{ marginBottom:'0.75rem' }}>Recent Announcements</p>
        <div style={{ display:'flex',flexDirection:'column',gap:'0.75rem' }}>
          {(annList.length > 0 ? annList.slice(0, 4) : [
            { id:1, title:'Mid-Term Exams Start Apr 10', content:'All students must be present 30 min before.', created_at:'2026-03-24' },
            { id:2, title:'Sports Day — Apr 18', content:'Annual sports event. Register by Apr 15.', created_at:'2026-03-22' },
          ]).map((a:any, i:number)=>(
            <div key={a.id||i} className="card-elevated" style={{ padding:'1rem',display:'flex',alignItems:'flex-start',gap:'0.875rem' }}>
              <div style={{ 
                width:'2rem', height:'2rem', borderRadius:'0.5rem', flexShrink:0,
                display:'flex', alignItems:'center', justifyContent:'center',
                background: i%3===0?'rgba(108,99,255,0.12)':i%3===1?'rgba(16,185,129,0.12)':'rgba(14,165,233,0.12)',
              }}>
                {annIcons[i%3]}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <p style={{ fontSize:'0.8125rem',fontWeight:700,color:'var(--txt-primary)',marginBottom:'0.15rem' }}>{a.title}</p>
                <p style={{ fontSize:'0.75rem',color:'var(--txt-secondary)',lineHeight:1.5 }}>{a.content || a.desc}</p>
              </div>
              <p style={{ fontSize:'0.7rem',color:'var(--txt-muted)',whiteSpace:'nowrap',flexShrink:0 }}>
                {a.created_at ? new Date(a.created_at).toLocaleDateString('en-IN') : ''}
              </p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
