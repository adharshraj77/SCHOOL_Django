import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BookOpen } from 'lucide-react';
import DataTable from '../../components/ui/DataTable';
import StatCard from '../../components/ui/StatCard';
import api from '../../lib/api';

export default function TeacherClassesPage() {
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['teacher-my-classes'],
    queryFn: () => api.get('/academics/class-subjects/').then(r=>r.data)
  });

  const list = data?.results || data || [];
  const filtered = list.filter((c:any) => 
    !search || c.subject_name?.toLowerCase().includes(search.toLowerCase()) || 
    c.class_group_name?.toLowerCase().includes(search.toLowerCase())
  );

  const cols = [
    { key:'subject', header:'Subject Details', render:(c:any)=>(
      <div>
        <p style={{ fontSize:'0.8125rem',fontWeight:600,color:'var(--txt-primary)' }}>{c.subject_name}</p>
        <p style={{ fontSize:'0.75rem',color:'var(--txt-muted)' }}>Code: {c.subject_code||'—'}</p>
      </div>
    )},
    { key:'class_group', header:'Class Assigned', render:(c:any)=><span className="badge badge-purple">{c.class_group_name}</span> },
    { key:'department', header:'Department', render:(c:any)=><span style={{ fontSize:'0.8rem',color:'var(--txt-secondary)' }}>{c.department_name||'—'}</span> },
  ];

  return (
    <div style={{ display:'flex',flexDirection:'column',gap:'1.5rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display:'flex',alignItems:'center',gap:'0.5rem' }}>
            <BookOpen size={20} style={{ color:'#10B981' }} /> My Classes
          </h1>
          <p className="page-subtitle">Subjects and classes currently assigned to you</p>
        </div>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))' }}>
        <StatCard title="Total Assigned Classes" value={list.length} icon={<BookOpen size={18}/>} color="teacher" delay={0} />
      </div>

      <div style={{ position:'relative', maxWidth:'400px' }}>
        <input className="input" placeholder="Search classes or subjects…" value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      <DataTable 
        columns={cols} 
        data={filtered} 
        isLoading={isLoading} 
        emptyMessage="No classes assigned to you." 
      />
    </div>
  );
}
