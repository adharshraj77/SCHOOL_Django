import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ClipboardList, Award, CheckCircle, Search } from 'lucide-react';
import DataTable from '../../components/ui/DataTable';
import StatCard from '../../components/ui/StatCard';
import api from '../../lib/api';

export default function StudentExamsPage() {
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['student-my-exams'],
    queryFn: () => api.get('/exams/exam-enrollments/').then(r=>r.data)
  });

  const rawExams = data?.results || data || [];
  const list = rawExams.map((enr:any) => ({
    ...enr.exam_details,
    roll_number: enr.roll_number
  }));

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
        <span className="badge badge-sky" style={{ marginTop:'0.25rem' }}>{e.exam_type_name||'Term Exam'}</span>
      </div>
    )},
    { key:'dates', header:'Duration', render:(e:any)=>(
      <div>
        <p style={{ fontSize:'0.75rem',fontWeight:500,color:'var(--txt-primary)' }}>{new Date(e.start_date).toLocaleDateString()}</p>
        <p style={{ fontSize:'0.6875rem',color:'var(--txt-muted)' }}>To {new Date(e.end_date).toLocaleDateString()}</p>
      </div>
    )},
    { key:'roll_number', header:'Roll Number', render:(e:any)=>(
      <span style={{ fontSize:'0.8125rem',fontWeight:700,color:'var(--accent)' }}>{e.roll_number||'TBA'}</span>
    )},
    { key:'status', header:'Results', render:(e:any)=>{
      if (new Date(e.end_date) > new Date()) return <span className="badge badge-yellow">Upcoming</span>;
      return <span className="badge badge-green"><CheckCircle size={10} /> Published</span>;
    }},
    { key:'actions', header:'Action', render:()=>(
      <button className="btn btn-sm btn-secondary" style={{ padding:'0.3rem 0.5rem',fontSize:'0.75rem' }}>
        View Details →
      </button>
    )},
  ];

  return (
    <div style={{ display:'flex',flexDirection:'column',gap:'1.5rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display:'flex',alignItems:'center',gap:'0.5rem' }}>
            <ClipboardList size={20} style={{ color:'#38BDF8' }} /> Exams & Results
          </h1>
          <p className="page-subtitle">Your exam enrollments, schedules, and published results</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard title="Total Enrolled Exams" value={list.length} icon={<ClipboardList size={18}/>} color="student" delay={0} />
        <StatCard title="Upcoming Exams" value={upcomingCount} icon={<Award size={18}/>} color="warning" delay={0.05} />
        <StatCard title="Completed Exams" value={recentCount} icon={<CheckCircle size={18}/>} color="success" delay={0.1} />
      </div>

      <div style={{ position:'relative', maxWidth:'400px' }}>
        <Search size={14} style={{ position:'absolute', left:'0.75rem', top:'50%', transform:'translateY(-50%)', color:'var(--txt-muted)' }} />
        <input className="input" style={{ paddingLeft:'2.25rem' }} placeholder="Search exams…" value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      <DataTable 
        columns={cols} 
        data={filtered} 
        isLoading={isLoading} 
        emptyMessage="No exams found for this academic year." 
      />
    </div>
  );
}
