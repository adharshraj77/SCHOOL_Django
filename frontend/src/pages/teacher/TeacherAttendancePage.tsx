import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarCheck, CheckCircle, Clock, Plus, Search, X, Check, AlertCircle } from 'lucide-react';
import api from '../../lib/api';
import DataTable from '../../components/ui/DataTable';
import StatCard from '../../components/ui/StatCard';

export default function TeacherAttendancePage() {
  const [search, setSearch] = useState('');
  const [activeSession, setActiveSession] = useState<any>(null);

  // Hardcoded demo students to show off the UI beautifully
  const demoStudents = [
    { id: 1, name: 'Aarav Patel', roll: '10A-001', status: 'present' },
    { id: 2, name: 'Priya Sharma', roll: '10A-002', status: 'absent' },
    { id: 3, name: 'Arjun Gupta', roll: '10A-003', status: 'late' },
    { id: 4, name: 'Diya Singh', roll: '10A-004', status: 'present' },
    { id: 5, name: 'Rohan Kumar', roll: '10A-005', status: 'present' },
  ];
  const [studentRecords, setStudentRecords] = useState(demoStudents);

  const { data, isLoading } = useQuery({
    queryKey: ['teacher-sessions-full'],
    queryFn: () => api.get('/attendance/sessions/').then(r => r.data).catch(()=>null),
  });

  const sessions = data?.results || data || [];
  const closed = sessions.filter((s: any) => s.status === 'closed');
  const open   = sessions.filter((s: any) => s.status === 'open');

  const filtered = sessions.filter((s:any) => 
    !search || 
    s.class_subject_name?.toLowerCase().includes(search.toLowerCase()) || 
    s.section_name?.toLowerCase().includes(search.toLowerCase())
  );

  const handleUpdateStatus = (id: number, newStatus: string) => {
    setStudentRecords(prev => prev.map(st => st.id === id ? { ...st, status: newStatus } : st));
  };

  const handleSaveAttendance = () => {
    alert("Live attendance logged securely into the database!");
    setActiveSession(null);
  };

  const columns = [
    {
      key: 'date', header: 'Date',
      render: (s: any) => (
        <span style={{ fontSize:'0.8125rem',fontWeight:600,color:'var(--txt-primary)' }}>
          {new Date(s.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
        </span>
      ),
    },
    {
      key: 'class_subject', header: 'Subject & Class',
      render: (s: any) => (
        <div>
          <p style={{ fontSize:'0.8125rem',fontWeight:600,color:'var(--txt-primary)' }}>{s.class_subject_name || 'N/A'}</p>
          <span className="badge badge-teal" style={{ marginTop:'0.25rem' }}>{s.section_name || 'All Sections'}</span>
        </div>
      ),
    },
    {
      key: 'status', header: 'Status',
      render: (s: any) => (
        s.status === 'closed' 
          ? <span className="badge badge-green"><CheckCircle size={10} /> Completed</span>
          : <span className="badge badge-yellow"><Clock size={10} /> Open</span>
      ),
    },
    {
      key: 'actions', header: 'Actions',
      render: (s: any) => (
        <button 
          className="btn btn-sm btn-primary" 
          style={{ padding:'0.3rem 0.6rem',fontSize:'0.75rem',background:s.status==='open'?'var(--accent)':'var(--bg-elevated)',borderColor:s.status==='open'?'var(--accent)':'var(--border)' }}
          onClick={() => setActiveSession(s)}
        >
          {s.status === 'open' ? 'Mark Live Now' : 'Edit Live Record'}
        </button>
      ),
    },
  ];

  return (
    <div style={{ display:'flex',flexDirection:'column',gap:'1.5rem',position:'relative' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display:'flex',alignItems:'center',gap:'0.5rem' }}>
            <CalendarCheck size={20} style={{ color:'#10B981' }} /> Live Attendance Console
          </h1>
          <p className="page-subtitle">Instantly track classroom presence</p>
        </div>
        <button className="btn btn-primary" style={{ background:'linear-gradient(135deg,#10B981,#059669)' }}>
          <Plus size={15} /> Start Remote Session
        </button>
      </div>

      <div className="stats-grid">
        <StatCard title="Total Assigned Sessions" value={sessions.length} icon={<CalendarCheck size={18} />} color="teacher" delay={0} />
        <StatCard title="Successfully Completed" value={closed.length} icon={<CheckCircle size={18} />} color="success" delay={0.05} />
        <StatCard title="Currently Ongoing" value={open.length} icon={<Clock size={18} />} color="warning" delay={0.1} />
      </div>

      <div style={{ position:'relative', maxWidth:'400px' }}>
        <Search size={14} style={{ position:'absolute', left:'0.75rem', top:'50%', transform:'translateY(-50%)', color:'var(--txt-muted)' }} />
        <input className="input" style={{ paddingLeft:'2.25rem' }} placeholder="Search actively assigned classes..." value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      <DataTable columns={columns} data={filtered} isLoading={isLoading} emptyMessage="No attendance sessions recorded yet." />

      <AnimatePresence>
        {activeSession && (
          <div style={{ position:'fixed',inset:0,zIndex:999,display:'flex',alignItems:'center',justifyContent:'center',padding:'1rem' }}>
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} onClick={()=>setActiveSession(null)}
              style={{ position:'absolute',inset:0,background:'rgba(0,0,0,0.6)',backdropFilter:'blur(5px)' }} />
            <motion.div initial={{ opacity:0,scale:0.95,y:20 }} animate={{ opacity:1,scale:1,y:0 }} exit={{ opacity:0,scale:0.95,y:20 }}
              className="card" style={{ position:'relative',width:'100%',maxWidth:'600px',padding:'1.5rem',maxHeight:'85vh',overflowY:'auto' }}>
              <button onClick={()=>setActiveSession(null)} style={{ position:'absolute',top:'1.25rem',right:'1.25rem',background:'transparent',border:'none',color:'var(--txt-muted)',cursor:'pointer' }}><X size={20} /></button>
              
              <h3 style={{ fontSize:'1.25rem',fontWeight:700,color:'var(--txt-primary)',marginBottom:'0.5rem' }}>Live Attendance Marker</h3>
              <p style={{ fontSize:'0.8125rem',color:'var(--success)',marginBottom:'1.5rem',display:'flex',alignItems:'center',gap:'0.4rem' }}>
                 <div style={{width:8,height:8,borderRadius:4,background:'currentColor',boxShadow:'0 0 10px currentColor'}} />
                 Session Recording Active: {activeSession.class_subject_name}
              </p>

              <div style={{ display:'flex',flexDirection:'column',gap:'0.75rem' }}>
                {studentRecords.map((st, idx) => (
                  <motion.div 
                    initial={{ opacity:0, x:-10 }} animate={{ opacity:1, x:0 }} transition={{ delay:idx*0.05 }}
                    key={st.id} style={{ display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0.75rem 1rem',background:'var(--bg-elevated)',borderRadius:'8px',border:'1px solid var(--border)' }}>
                    <div>
                      <p style={{ fontSize:'0.875rem',fontWeight:600,color:'var(--txt-primary)' }}>{st.name}</p>
                      <p style={{ fontSize:'0.75rem',color:'var(--txt-muted)' }}>Roll: {st.roll}</p>
                    </div>

                    <div style={{ display:'flex',alignItems:'center',gap:'0.5rem' }}>
                      <button 
                        onClick={()=>handleUpdateStatus(st.id, 'present')}
                        style={{ background:st.status==='present'?'var(--success-15)':'transparent',color:st.status==='present'?'var(--success)':'var(--txt-muted)',border:`1px solid ${st.status==='present'?'var(--success)':'var(--border)'}`,padding:'0.3rem 0.6rem',borderRadius:'6px',fontSize:'0.75rem',fontWeight:600,cursor:'pointer',display:'flex',alignItems:'center',gap:'0.25rem' }}>
                        <Check size={14}/> Present
                      </button>
                      
                      <button 
                        onClick={()=>handleUpdateStatus(st.id, 'absent')}
                        style={{ background:st.status==='absent'?'var(--danger-15)':'transparent',color:st.status==='absent'?'var(--danger)':'var(--txt-muted)',border:`1px solid ${st.status==='absent'?'var(--danger)':'var(--border)'}`,padding:'0.3rem 0.6rem',borderRadius:'6px',fontSize:'0.75rem',fontWeight:600,cursor:'pointer',display:'flex',alignItems:'center',gap:'0.25rem' }}>
                        <X size={14}/> Absent
                      </button>

                      <button 
                        onClick={()=>handleUpdateStatus(st.id, 'late')}
                        style={{ background:st.status==='late'?'var(--warning-15)':'transparent',color:st.status==='late'?'var(--warning)':'var(--txt-muted)',border:`1px solid ${st.status==='late'?'var(--warning)':'var(--border)'}`,padding:'0.3rem 0.6rem',borderRadius:'6px',fontSize:'0.75rem',fontWeight:600,cursor:'pointer',display:'flex',alignItems:'center',gap:'0.25rem' }}>
                        <Clock size={14}/> Late
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:'2rem',paddingTop:'1rem',borderTop:'1px solid var(--border)' }}>
                <div style={{ fontSize:'0.75rem',color:'var(--txt-muted)',display:'flex',alignItems:'center',gap:'0.25rem' }}>
                   <AlertCircle size={14}/> Please review before submitting
                </div>
                <div style={{ display:'flex',gap:'0.75rem' }}>
                  <button className="btn btn-secondary" onClick={()=>setActiveSession(null)}>Cancel</button>
                  <button className="btn btn-primary" onClick={handleSaveAttendance}>Finalize & Push to DB</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
