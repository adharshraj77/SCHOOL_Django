import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FileText, Plus, Search, CheckCircle, Clock } from 'lucide-react';
import DataTable from '../../components/ui/DataTable';
import StatCard from '../../components/ui/StatCard';
import api from '../../lib/api';

export default function TeacherAssignmentsPage() {
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['teacher-assignments-list'],
    queryFn: () => api.get('/assignments/assignments/').then(r=>r.data)
  });

  const list = data?.results || data || [];

  const activeCount = list.filter((a:any) => new Date(a.due_date) >= new Date()).length;
  const overdueCount = list.length - activeCount;

  const filtered = list.filter((a:any) => 
    !search || a.title?.toLowerCase().includes(search.toLowerCase()) || 
    a.class_subject_name?.toLowerCase().includes(search.toLowerCase())
  );

  const cols = [
    { key:'title', header:'Assignment Title', render:(a:any)=>(
      <div>
        <p style={{ fontSize:'0.8125rem',fontWeight:600,color:'var(--txt-primary)' }}>{a.title}</p>
        <span className="badge badge-teal" style={{ marginTop:'0.25rem' }}>{a.class_subject_name||'N/A'}</span>
      </div>
    )},
    { key:'due_date', header:'Due Date', render:(a:any)=>{
      const due = new Date(a.due_date);
      const late = due < new Date();
      return (
        <div>
          <p style={{ fontSize:'0.75rem',fontWeight:500,color:'var(--txt-primary)' }}>{due.toLocaleDateString()}</p>
          <span style={{ fontSize:'0.6875rem',fontWeight:600,color:late?'var(--danger)':'var(--success)' }}>
            {late ? 'Overdue' : 'Active'}
          </span>
        </div>
      );
    }},
    { key:'submissions', header:'Submissions', render:(a:any)=>(
      <span style={{ display:'flex',alignItems:'center',gap:'0.375rem',fontSize:'0.8125rem',fontWeight:600,color:'var(--txt-secondary)' }}>
        <CheckCircle size={13} style={{ color:'var(--success)' }} />
        {a.submission_count??0} received
      </span>
    )},
    { key:'actions', header:'Action', render:()=>(
      <button className="btn btn-sm btn-secondary" style={{ padding:'0.3rem 0.5rem',fontSize:'0.75rem' }}>
        Review
      </button>
    )},
  ];

  return (
    <div style={{ display:'flex',flexDirection:'column',gap:'1.5rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display:'flex',alignItems:'center',gap:'0.5rem' }}>
            <FileText size={20} style={{ color:'#10B981' }} /> Assignment Submissions
          </h1>
          <p className="page-subtitle">Track, review, and grade student submissions</p>
        </div>
        <button className="btn btn-primary" style={{ background:'linear-gradient(135deg,#10B981,#059669)' }}>
          <Plus size={15} /> Create Homework
        </button>
      </div>

      <div className="stats-grid">
        <StatCard title="Total Handed Out" value={list.length} icon={<FileText size={18}/>} color="teacher" delay={0} />
        <StatCard title="Active Submissions" value={activeCount} icon={<CheckCircle size={18}/>} color="success" delay={0.05} />
        <StatCard title="Overdue / Closed" value={overdueCount} icon={<Clock size={18}/>} color="danger" delay={0.1} />
      </div>

      <div style={{ position:'relative', maxWidth:'400px' }}>
        <Search size={14} style={{ position:'absolute', left:'0.75rem', top:'50%', transform:'translateY(-50%)', color:'var(--txt-muted)' }} />
        <input className="input" style={{ paddingLeft:'2.25rem' }} placeholder="Search assignments…" value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      <DataTable 
        columns={cols} 
        data={filtered} 
        isLoading={isLoading} 
        emptyMessage="No assignments found. Hit Create Homework to start." 
      />
    </div>
  );
}
