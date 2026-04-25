import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Download, Clock, AlertCircle, Search, Link2, UploadCloud, X } from 'lucide-react';
import api from '../../lib/api';
import DataTable from '../../components/ui/DataTable';
import StatCard from '../../components/ui/StatCard';

export default function StudentAssignmentsPage() {
  const [search, setSearch] = useState('');
  const [submitModal, setSubmitModal] = useState<any>(null);
  const [linkInput, setLinkInput] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['student-my-assignments'],
    queryFn: () => api.get('/assignments/assignments/').then(r => r.data).catch(() => null),
  });

  const list = data?.results || data || [];

  const now = new Date();
  const activeCount = list.filter((a: any) => new Date(a.due_date) >= now).length;
  const overdueCount = list.filter((a: any) => new Date(a.due_date) < now).length;

  const filtered = list.filter((a:any) => 
    !search || 
    a.title?.toLowerCase().includes(search.toLowerCase()) || 
    a.class_subject_name?.toLowerCase().includes(search.toLowerCase())
  );

  const handleFakeSubmit = () => {
    alert(`Testing Mode: Submitted Google Drive link for ${submitModal.title}! Backend processing omitted for demo.`);
    setSubmitModal(null);
    setLinkInput('');
  };

  const columns = [
    {
      key: 'title', header: 'Assignment',
      render: (a: any) => (
        <div>
          <p style={{ fontSize:'0.8125rem',fontWeight:600,color:'var(--txt-primary)' }}>{a.title}</p>
          <span className="badge badge-sky" style={{ marginTop:'0.25rem' }}>{a.class_subject_name || 'N/A'}</span>
        </div>
      ),
    },
    {
      key: 'due_date', header: 'Due Date',
      render: (a: any) => {
        const due = new Date(a.due_date);
        const late = due < now;
        return (
          <div>
            <p style={{ fontSize:'0.75rem',fontWeight:500,color:'var(--txt-primary)' }}>{due.toLocaleDateString()}</p>
            <p style={{ fontSize:'0.6875rem',color:late?'var(--danger)':'var(--txt-muted)' }}>{late?'Overdue':due.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</p>
          </div>
        );
      },
    },
    {
      key: 'marks', header: 'Max Marks',
      render: (a: any) => (
        <span style={{ fontSize:'0.8125rem',fontWeight:700,color:'var(--accent)' }}>{a.max_marks} pts</span>
      ),
    },
    {
      key: 'action', header: 'Action',
      render: (a: any) => {
        const late = new Date(a.due_date) < now;
        return (
          <button 
            className={`btn btn-sm ${late ? 'btn-secondary' : 'btn-primary'}`} 
            style={{ padding:'0.3rem 0.6rem',fontSize:'0.75rem' }}
            onClick={() => setSubmitModal(a)}
          >
            {late ? 'View Past Due' : 'Submit Work'}
          </button>
        );
      },
    },
  ];

  return (
    <div style={{ display:'flex',flexDirection:'column',gap:'1.5rem',position:'relative' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display:'flex',alignItems:'center',gap:'0.5rem' }}>
            <FileText size={20} style={{ color:'#38BDF8' }} /> Assignments
          </h1>
          <p className="page-subtitle">View and submit your homework (PDF or Drive Links)</p>
        </div>
        <button className="btn btn-secondary">
          <Download size={14} /> Download Summary
        </button>
      </div>

      <div className="stats-grid">
        <StatCard title="Total Assigned" value={list.length} icon={<FileText size={18} />} color="student" delay={0} />
        <StatCard title="Pending" value={activeCount} icon={<Clock size={18} />} color="warning" delay={0.05} />
        <StatCard title="Overdue" value={overdueCount} icon={<AlertCircle size={18} />} color="danger" delay={0.1} />
      </div>

      <div style={{ position:'relative', maxWidth:'400px' }}>
        <Search size={14} style={{ position:'absolute', left:'0.75rem', top:'50%', transform:'translateY(-50%)', color:'var(--txt-muted)' }} />
        <input className="input" style={{ paddingLeft:'2.25rem' }} placeholder="Search assignments…" value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      <DataTable 
        columns={columns} 
        data={filtered} 
        isLoading={isLoading} 
        emptyMessage="No assignments assigned yet." 
      />

      <AnimatePresence>
        {submitModal && (
          <div style={{ position:'fixed',inset:0,zIndex:999,display:'flex',alignItems:'center',justifyContent:'center',padding:'1rem' }}>
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} onClick={()=>setSubmitModal(null)}
              style={{ position:'absolute',inset:0,background:'rgba(0,0,0,0.5)',backdropFilter:'blur(4px)' }} />
            <motion.div initial={{ opacity:0,scale:0.95,y:20 }} animate={{ opacity:1,scale:1,y:0 }} exit={{ opacity:0,scale:0.95,y:20 }}
              className="card" style={{ position:'relative',width:'100%',maxWidth:'480px',padding:'1.5rem',border:'1px solid var(--border)' }}>
              
              <button onClick={()=>setSubmitModal(null)} style={{ position:'absolute',top:'1rem',right:'1rem',background:'transparent',border:'none',color:'var(--txt-muted)',cursor:'pointer' }}>
                <X size={20} />
              </button>

              <div style={{ display:'flex',alignItems:'center',gap:'0.75rem',marginBottom:'1.5rem' }}>
                <div style={{ width:40,height:40,borderRadius:'8px',background:'var(--accent)',display:'flex',alignItems:'center',justifyContent:'center',color:'white' }}>
                  <UploadCloud size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize:'1.125rem',fontWeight:700,color:'var(--txt-primary)' }}>Submit Work</h3>
                  <p style={{ fontSize:'0.75rem',color:'var(--txt-secondary)' }}>{submitModal.title}</p>
                </div>
              </div>

              <div style={{ display:'flex',flexDirection:'column',gap:'1.25rem' }}>
                <div>
                  <label style={{ display:'block',fontSize:'0.75rem',fontWeight:600,color:'var(--txt-secondary)',marginBottom:'0.5rem' }}>Option 1: Google Drive Link</label>
                  <div style={{ position:'relative' }}>
                    <Link2 size={16} style={{ position:'absolute',left:'0.75rem',top:'50%',transform:'translateY(-50%)',color:'var(--txt-muted)' }} />
                    <input className="input" style={{ paddingLeft:'2.25rem' }} placeholder="https://drive.google.com/..." value={linkInput} onChange={e=>setLinkInput(e.target.value)} />
                  </div>
                </div>

                <div style={{ display:'flex',alignItems:'center',gap:'1rem' }}>
                  <div style={{ flex:1,height:'1px',background:'var(--border)' }} />
                  <span style={{ fontSize:'0.75rem',fontWeight:600,color:'var(--txt-muted)' }}>OR</span>
                  <div style={{ flex:1,height:'1px',background:'var(--border)' }} />
                </div>

                <div>
                  <label style={{ display:'block',fontSize:'0.75rem',fontWeight:600,color:'var(--txt-secondary)',marginBottom:'0.5rem' }}>Option 2: Upload PDF File</label>
                  <div style={{ border:'2px dashed var(--border)',borderRadius:'8px',padding:'1.5rem',textAlign:'center',background:'var(--bg-elevated)' }}>
                    <UploadCloud size={24} style={{ color:'var(--txt-muted)',marginBottom:'0.5rem' }} />
                    <p style={{ fontSize:'0.8125rem',color:'var(--txt-primary)',fontWeight:500 }}>Drop your PDF file here</p>
                    <p style={{ fontSize:'0.75rem',color:'var(--txt-muted)' }}>Maximum file size 10MB</p>
                    <button className="btn btn-secondary btn-sm" style={{ marginTop:'1rem' }}>Browse Files...</button>
                  </div>
                </div>
              </div>

              <div style={{ display:'flex',justifyContent:'flex-end',gap:'0.75rem',marginTop:'1.5rem' }}>
                <button className="btn btn-secondary" onClick={()=>setSubmitModal(null)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleFakeSubmit}>Submit Assignment</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
