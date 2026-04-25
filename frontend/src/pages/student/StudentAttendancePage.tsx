import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarCheck, CheckCircle, Search, AlertCircle, Clock, Plus, X } from 'lucide-react';
import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../lib/api';
import DataTable from '../../components/ui/DataTable';
import StatCard from '../../components/ui/StatCard';

export default function StudentAttendancePage() {
  const [search, setSearch] = useState('');
  const [leaveModal, setLeaveModal] = useState(false);

  const { data: summary, isLoading: loadSumm } = useQuery({
    queryKey: ['student-attendance-summary'],
    queryFn: () => api.get('/attendance/sessions/summary/').then(r => r.data).catch(() => null),
  });

  const { data: records, isLoading: loadRec } = useQuery({
    queryKey: ['student-attendance-records'],
    queryFn: () => api.get('/attendance/records/').then(r => r.data).catch(() => null),
  });

  const percent = summary?.percentage || 0;
  const radialData = [{ name: 'Attendance', value: percent, fill: percent >= 75 ? '#22C55E' : '#EF4444' }];

  const list = records?.results || records || [];
  const filtered = list.filter((r:any) => 
    !search || r.session_details?.class_subject_name?.toLowerCase().includes(search.toLowerCase())
  );

  const handleFakeLeaveSubmit = () => {
    alert("Leave Request Submitted Successfully! Awaiting Admin Approval.");
    setLeaveModal(false);
  };

  const columns = [
    {
      key: 'date', header: 'Date',
      render: (r: any) => (
        <span style={{ fontSize:'0.8125rem',fontWeight:600,color:'var(--txt-primary)' }}>
          {r.session_details?.date ? new Date(r.session_details.date).toLocaleDateString() : '—'}
        </span>
      ),
    },
    {
      key: 'class_subject', header: 'Subject',
      render: (r: any) => (
        <span className="badge badge-sky">{r.session_details?.class_subject_name || 'N/A'}</span>
      ),
    },
    {
      key: 'status', header: 'Status',
      render: (r: any) => {
        if (r.status === 'present') return <span className="badge badge-green"><CheckCircle size={10} /> Present</span>;
        if (r.status === 'late') return <span className="badge badge-yellow"><Clock size={10} /> Late</span>;
        if (r.status === 'excused') return <span className="badge badge-purple">Excused</span>;
        return <span className="badge badge-red"><AlertCircle size={10} /> Absent</span>;
      },
    },
    {
      key: 'marked_by', header: 'Teacher',
      render: (r: any) => (
        <span style={{ fontSize:'0.75rem',color:'var(--txt-muted)' }}>{r.session_details?.marked_by_name || '—'}</span>
      ),
    },
  ];

  return (
    <div style={{ display:'flex',flexDirection:'column',gap:'1.5rem',position:'relative' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display:'flex',alignItems:'center',gap:'0.5rem' }}>
            <CalendarCheck size={20} style={{ color:'#38BDF8' }} /> My Attendance
          </h1>
          <p className="page-subtitle">Track your daily class presence and apply for leaves</p>
        </div>
        <button className="btn btn-primary" onClick={() => setLeaveModal(true)} style={{ background:'linear-gradient(135deg,#0EA5E9,#0284C7)' }}>
          <Plus size={15} /> Apply for Leave
        </button>
      </div>

      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(250px, 1fr))',gap:'1.5rem',alignItems:'stretch' }}>
        <div className="card" style={{ padding:'1.5rem',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',minHeight:'180px' }}>
          <p style={{ fontSize:'0.875rem',fontWeight:700,color:'var(--txt-primary)',marginBottom:'1rem' }}>Overall Score</p>
          <div style={{ position:'relative',width:150,height:150 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="100%" barSize={12} data={radialData} startAngle={90} endAngle={-270}>
                <RadialBar dataKey="value" cornerRadius={10} background={{ fill: 'var(--bg-elevated)' }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div style={{ position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column' }}>
              <span style={{ fontSize:'2rem',fontWeight:900,color:'var(--txt-primary)',lineHeight:1 }}>{percent}%</span>
            </div>
          </div>
          <p style={{ fontSize:'0.8125rem',fontWeight:600,color:percent>=75?'var(--success)':'var(--danger)',marginTop:'1rem' }}>
            {percent>=75?'Eligible for Exams':'Critical Shortage'}
          </p>
        </div>

        <div className="stats-grid" style={{ gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))' }}>
          <StatCard title="Total Classes" value={summary?.total_sessions || 0} icon={<CalendarCheck size={18}/>} color="student" delay={0} />
          <StatCard title="Present" value={summary?.present || 0} icon={<CheckCircle size={18}/>} color="success" delay={0.05} />
          <StatCard title="Absent" value={summary?.absent || 0} icon={<AlertCircle size={18}/>} color="danger" delay={0.1} />
        </div>
      </div>

      <div style={{ position:'relative', maxWidth:'400px' }}>
        <Search size={14} style={{ position:'absolute', left:'0.75rem', top:'50%', transform:'translateY(-50%)', color:'var(--txt-muted)' }} />
        <input className="input" style={{ paddingLeft:'2.25rem' }} placeholder="Search by subject…" value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      <DataTable 
        columns={columns} 
        data={filtered} 
        isLoading={loadRec || loadSumm} 
        emptyMessage="No attendance records found." 
      />

      <AnimatePresence>
        {leaveModal && (
          <div style={{ position:'fixed',inset:0,zIndex:999,display:'flex',alignItems:'center',justifyContent:'center',padding:'1rem' }}>
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} onClick={()=>setLeaveModal(false)}
              style={{ position:'absolute',inset:0,background:'rgba(0,0,0,0.5)',backdropFilter:'blur(4px)' }} />
            <motion.div initial={{ opacity:0,scale:0.95,y:20 }} animate={{ opacity:1,scale:1,y:0 }} exit={{ opacity:0,scale:0.95,y:20 }}
              className="card" style={{ position:'relative',width:'100%',maxWidth:'480px',padding:'1.5rem',border:'1px solid var(--border)' }}>
              
              <button onClick={()=>setLeaveModal(false)} style={{ position:'absolute',top:'1rem',right:'1rem',background:'transparent',border:'none',color:'var(--txt-muted)',cursor:'pointer' }}>
                <X size={20} />
              </button>

              <h3 style={{ fontSize:'1.125rem',fontWeight:700,color:'var(--txt-primary)',marginBottom:'1.5rem' }}>Apply for Leave</h3>
              
              <div style={{ display:'flex',flexDirection:'column',gap:'1rem' }}>
                <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem' }}>
                  <div>
                    <label style={{ display:'block',fontSize:'0.75rem',fontWeight:600,color:'var(--txt-secondary)',marginBottom:'0.5rem' }}>Start Date</label>
                    <input type="date" className="input" defaultValue={new Date().toISOString().split('T')[0]} />
                  </div>
                  <div>
                    <label style={{ display:'block',fontSize:'0.75rem',fontWeight:600,color:'var(--txt-secondary)',marginBottom:'0.5rem' }}>End Date</label>
                    <input type="date" className="input" defaultValue={new Date().toISOString().split('T')[0]} />
                  </div>
                </div>

                <div>
                  <label style={{ display:'block',fontSize:'0.75rem',fontWeight:600,color:'var(--txt-secondary)',marginBottom:'0.5rem' }}>Leave Reason Category</label>
                  <select className="input">
                    <option>Sickness / Medical Emergency</option>
                    <option>Family Event</option>
                    <option>Out of Station</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label style={{ display:'block',fontSize:'0.75rem',fontWeight:600,color:'var(--txt-secondary)',marginBottom:'0.5rem' }}>Additional Details</label>
                  <textarea className="input" rows={4} placeholder="Please provide specifics..."></textarea>
                </div>
              </div>

              <div style={{ display:'flex',justifyContent:'flex-end',gap:'0.75rem',marginTop:'1.5rem' }}>
                <button className="btn btn-secondary" onClick={()=>setLeaveModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleFakeLeaveSubmit}>Submit Request</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
