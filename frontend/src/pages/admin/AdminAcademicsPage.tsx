import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Users, GraduationCap, Plus, Trash2, X, Edit2 } from 'lucide-react';
import api from '../../lib/api';
import DataTable from '../../components/ui/DataTable';
import StatCard from '../../components/ui/StatCard';

export default function AdminAcademicsPage() {
  const [modal, setModal] = useState<'subject'|'teacher'|null>(null);
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const { data: classGroups, isLoading } = useQuery({
    queryKey: ['admin-class-groups'],
    queryFn: () => api.get('/academics/classes/').then(r => r.data).catch(()=>null),
  });
  const { data: subjects, isLoading: subLoading } = useQuery({
    queryKey: ['admin-subjects'],
    queryFn: () => api.get('/academics/subjects/').then(r => r.data).catch(()=>null),
  });
  const { data: departments } = useQuery({
    queryKey: ['admin-departments'],
    queryFn: () => api.get('/academics/departments/').then(r => r.data).catch(()=>null),
  });

  const classList = classGroups?.results || classGroups || [];
  const subjectList = subjects?.results || subjects || [];
  const deptList = departments?.results || departments || [];

  const handleAction = (type: string) => {
    alert(`Demo Mode: Action '${type}' successful! Data synchronization omitted.`);
    setModal(null);
  };

  const classColumns = [
    {
      key: 'name', header: 'Class Group',
      render: (c: any) => (
        <div style={{ display:'flex',alignItems:'center',gap:'0.75rem' }}>
          <div style={{ width:32,height:32,borderRadius:'8px',background:'var(--admin-15)',color:'var(--admin)',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:'0.75rem' }}>
            {c.name?.charAt(0)}
          </div>
          <div>
            <p style={{ fontSize:'0.8125rem',fontWeight:600,color:'var(--txt-primary)' }}>{c.name}</p>
            <p style={{ fontSize:'0.75rem',color:'var(--txt-muted)' }}>{c.academic_year_name || 'Year 2025-26'}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'class_teacher', header: 'Class Teacher',
      render: (c: any) => (
        <span style={{ fontSize:'0.8125rem',color:c.class_teacher_name?'var(--txt-secondary)':'var(--warning)',fontWeight:500 }}>
          {c.class_teacher_name || 'Unassigned'}
        </span>
      ),
    },
    {
      key: 'students', header: 'Strength',
      render: (c: any) => <span style={{ fontSize:'0.8125rem',fontWeight:700,color:'var(--txt-primary)' }}>{c.student_count||0}</span>,
    },
    {
      key: 'actions', header: 'Action',
      render: (c: any) => (
        <button 
          className="btn btn-sm btn-secondary" 
          style={{ padding:'0.3rem 0.6rem',fontSize:'0.75rem' }}
          onClick={()=>{ setSelectedItem(c); setModal('teacher'); }}
        >
          <Edit2 size={12} style={{ marginRight:'0.25rem' }} /> Assign Teacher
        </button>
      ),
    },
  ];

  const subjectColumns = [
    {
      key: 'name', header: 'Subject & Code',
      render: (s: any) => (
        <div>
          <p style={{ fontSize:'0.8125rem',fontWeight:600,color:'var(--txt-primary)' }}>{s.name}</p>
          <p style={{ fontSize:'0.75rem',color:'var(--txt-muted)' }}>{s.code}</p>
        </div>
      ),
    },
    {
      key: 'department', header: 'Department',
      render: (s: any) => <span className="badge badge-teal">{s.department_name || 'General'}</span>,
    },
    {
      key: 'credit_hours', header: 'Credits',
      render: (s: any) => <span style={{ fontSize:'0.8125rem',fontWeight:600,color:'var(--accent)' }}>{s.credit_hours ?? 3}</span>,
    },
    {
      key: 'actions', header: 'Action',
      render: (s: any) => (
        <button 
          className="btn btn-sm" 
          style={{ padding:'0.3rem',background:'transparent',color:'var(--danger)',border:'none' }}
          onClick={()=>handleAction(`Deleted Subject: ${s.name}`)}
        >
          <Trash2 size={16} />
        </button>
      ),
    },
  ];

  return (
    <div style={{ display:'flex',flexDirection:'column',gap:'1.5rem',position:'relative' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display:'flex',alignItems:'center',gap:'0.5rem' }}>
            <BookOpen size={20} style={{ color:'#8B5CF6' }} /> Academics Management
          </h1>
          <p className="page-subtitle">Configure classes, subjects, credits, and map faculty to courses</p>
        </div>
        <button className="btn btn-primary" onClick={()=>setModal('subject')} style={{ background:'linear-gradient(135deg,#8B5CF6,#7C3AED)' }}>
          <Plus size={15} /> Add New Subject
        </button>
      </div>

      <div className="stats-grid">
        <StatCard title="Total Classes Built" value={classList.length} icon={<BookOpen size={18} />} color="admin" delay={0} />
        <StatCard title="Total Subjects" value={subjectList.length} icon={<GraduationCap size={18} />} color="teacher" delay={0.05} />
        <StatCard title="Registered Departments" value={deptList.length} icon={<Users size={18} />} color="student" delay={0.1} />
      </div>

      <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1.5rem' }}>
        <div>
          <h2 className="section-label" style={{ marginBottom:'0.75rem' }}>Master Classes Array</h2>
          <DataTable columns={classColumns} data={classList} isLoading={isLoading} emptyMessage="No classes found." />
        </div>
        <div>
          <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'0.75rem' }}>
            <h2 className="section-label">Master Subject Directory</h2>
            <span className="badge badge-purple">{subjectList.length} Listed</span>
          </div>
          <DataTable columns={subjectColumns} data={subjectList} isLoading={subLoading} emptyMessage="No subjects registered." />
        </div>
      </div>

      <AnimatePresence>
        {modal === 'subject' && (
          <div style={{ position:'fixed',inset:0,zIndex:999,display:'flex',alignItems:'center',justifyContent:'center',padding:'1rem' }}>
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} onClick={()=>setModal(null)}
              style={{ position:'absolute',inset:0,background:'rgba(0,0,0,0.5)',backdropFilter:'blur(4px)' }} />
            <motion.div initial={{ opacity:0,scale:0.95,y:20 }} animate={{ opacity:1,scale:1,y:0 }} exit={{ opacity:0,scale:0.95,y:20 }}
              className="card" style={{ position:'relative',width:'100%',maxWidth:'400px',padding:'1.5rem' }}>
              <button onClick={()=>setModal(null)} style={{ position:'absolute',top:'1rem',right:'1rem',background:'transparent',border:'none',color:'var(--txt-muted)',cursor:'pointer' }}><X size={20} /></button>
              
              <h3 style={{ fontSize:'1.125rem',fontWeight:700,color:'var(--txt-primary)',marginBottom:'1.5rem',display:'flex',alignItems:'center',gap:'0.5rem' }}>
                <GraduationCap size={18} style={{ color:'var(--accent)' }}/> Build New Subject
              </h3>
              
              <div style={{ display:'flex',flexDirection:'column',gap:'1rem' }}>
                <div>
                  <label style={{ display:'block',fontSize:'0.75rem',fontWeight:600,color:'var(--txt-secondary)',marginBottom:'0.5rem' }}>Subject Name</label>
                  <input type="text" className="input" placeholder="e.g., Advanced Mathematics" />
                </div>
                <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem' }}>
                  <div>
                    <label style={{ display:'block',fontSize:'0.75rem',fontWeight:600,color:'var(--txt-secondary)',marginBottom:'0.5rem' }}>Subject Code</label>
                    <input type="text" className="input" placeholder="e.g., MAT201" />
                  </div>
                  <div>
                    <label style={{ display:'block',fontSize:'0.75rem',fontWeight:600,color:'var(--txt-secondary)',marginBottom:'0.5rem' }}>Credit Hours</label>
                    <input type="number" className="input" defaultValue={3} min={1} max={10} />
                  </div>
                </div>
                <div>
                  <label style={{ display:'block',fontSize:'0.75rem',fontWeight:600,color:'var(--txt-secondary)',marginBottom:'0.5rem' }}>Assign to Department</label>
                  <select className="input">
                    <option value="">Select Department...</option>
                    {deptList.map((d:any)=><option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display:'flex',justifyContent:'flex-end',gap:'0.75rem',marginTop:'2rem' }}>
                <button className="btn btn-secondary" onClick={()=>setModal(null)}>Cancel</button>
                <button className="btn btn-primary" onClick={()=>handleAction('Subject Creation')}>Publish Subject</button>
              </div>
            </motion.div>
          </div>
        )}

        {modal === 'teacher' && selectedItem && (
          <div style={{ position:'fixed',inset:0,zIndex:999,display:'flex',alignItems:'center',justifyContent:'center',padding:'1rem' }}>
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} onClick={()=>setModal(null)}
              style={{ position:'absolute',inset:0,background:'rgba(0,0,0,0.5)',backdropFilter:'blur(4px)' }} />
            <motion.div initial={{ opacity:0,scale:0.95,y:20 }} animate={{ opacity:1,scale:1,y:0 }} exit={{ opacity:0,scale:0.95,y:20 }}
              className="card" style={{ position:'relative',width:'100%',maxWidth:'400px',padding:'1.5rem' }}>
              <button onClick={()=>setModal(null)} style={{ position:'absolute',top:'1rem',right:'1rem',background:'transparent',border:'none',color:'var(--txt-muted)',cursor:'pointer' }}><X size={20} /></button>
              
              <h3 style={{ fontSize:'1.125rem',fontWeight:700,color:'var(--txt-primary)',marginBottom:'0.5rem' }}>Assign Class Teacher</h3>
              <p style={{ fontSize:'0.75rem',color:'var(--txt-secondary)',marginBottom:'1.5rem' }}>Selecting class head for <strong style={{color:'var(--txt-primary)'}}>{selectedItem.name}</strong></p>

              <div>
                <label style={{ display:'block',fontSize:'0.75rem',fontWeight:600,color:'var(--txt-secondary)',marginBottom:'0.5rem' }}>Select New Faculty Member</label>
                <select className="input">
                  <option value="">Choose Teacher...</option>
                  <option value="1">Teacher 01</option>
                  <option value="2">Teacher 02</option>
                  <option value="3">Teacher 03</option>
                  <option value="4">Teacher 04</option>
                  <option value="5">Teacher 05</option>
                </select>
              </div>

              <div style={{ display:'flex',justifyContent:'flex-end',gap:'0.75rem',marginTop:'2rem' }}>
                <button className="btn btn-secondary" onClick={()=>setModal(null)}>Cancel</button>
                <button className="btn btn-primary" onClick={()=>handleAction('Teacher Reassignment')}>Save Assignment</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
