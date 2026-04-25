import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ClipboardList, Award, CheckCircle, Search } from 'lucide-react';
import DataTable from '../../components/ui/DataTable';
import StatCard from '../../components/ui/StatCard';
import api from '../../lib/api';

export default function TeacherExamsPage() {
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['teacher-assigned-exams'],
    queryFn: () => api.get('/exams/exams/').then(r=>r.data)
  });

  const list = data?.results || data || [];

  const upcomingCount = list.filter((e:any) => new Date(e.start_date) > new Date()).length;
  const recentCount = list.length - upcomingCount;

  const filtered = list.filter((e:any) => 
    !search || e.title?.toLowerCase().includes(search.toLowerCase()) || 
    e.exam_type_name?.toLowerCase().includes(search.toLowerCase())
  );

  const cols = [
    { key:'exam', header:'Exam & Type', render:(e:any)=>(
      <div>
        <p style={{ fontSize:'0.8125rem',fontWeight:600,color:'var(--txt-primary)' }}>{e.title}</p>
        <span className="badge badge-teal" style={{ marginTop:'0.25rem' }}>{e.exam_type_name||'Term Exam'}</span>
      </div>
    )},
    { key:'dates', header:'Duration', render:(e:any)=>(
      <div>
        <p style={{ fontSize:'0.75rem',fontWeight:500,color:'var(--txt-primary)' }}>{new Date(e.start_date).toLocaleDateString()}</p>
        <p style={{ fontSize:'0.6875rem',color:'var(--txt-muted)' }}>To {new Date(e.end_date).toLocaleDateString()}</p>
      </div>
    )},
    { key:'status', header:'Status', render:(e:any)=>{
      if (new Date(e.start_date) > new Date()) return <span className="badge badge-yellow">Upcoming</span>;
      if (e.is_published) return <span className="badge badge-green"><CheckCircle size={10} /> Published</span>;
      return <span className="badge badge-sky">Grading Open</span>;
    }},
    { key:'actions', header:'Action', render:(e:any)=>(
      <button className="btn btn-sm btn-secondary" style={{ padding:'0.3rem 0.5rem',fontSize:'0.75rem' }}>
        {e.is_published ? 'View Results' : 'Enter Marks'}
      </button>
    )},
  ];

  return (
    <div style={{ display:'flex',flexDirection:'column',gap:'1.5rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display:'flex',alignItems:'center',gap:'0.5rem' }}>
            <ClipboardList size={20} style={{ color:'#10B981' }} /> Exams & Grading
          </h1>
          <p className="page-subtitle">Manage examination schedules and enter student marks</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard title="Total Assigned Exams" value={list.length} icon={<ClipboardList size={18}/>} color="teacher" delay={0} />
        <StatCard title="Upcoming Exams" value={upcomingCount} icon={<Award size={18}/>} color="warning" delay={0.05} />
        <StatCard title="Completed/Graded" value={recentCount} icon={<CheckCircle size={18}/>} color="success" delay={0.1} />
      </div>

      <div style={{ position:'relative', maxWidth:'400px' }}>
        <Search size={14} style={{ position:'absolute', left:'0.75rem', top:'50%', transform:'translateY(-50%)', color:'var(--txt-muted)' }} />
        <input className="input" style={{ paddingLeft:'2.25rem' }} placeholder="Search exams…" value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      <DataTable 
        columns={cols} 
        data={filtered} 
        isLoading={isLoading} 
        emptyMessage="No exams found. You currently have no grading tasks assigned." 
      />
    </div>
  );
}
