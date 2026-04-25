import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, Plus, Edit2, Trash2, Clock, CheckCircle } from 'lucide-react';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import StatCard from '../../components/ui/StatCard';
import api from '../../lib/api';

function AssignmentForm({ initial, onSave, onClose }: { initial?:any; onSave:(d:any)=>void; onClose:()=>void }) {
  const { data: classSubjects } = useQuery({ queryKey:['cs-assignments'], queryFn:()=>api.get('/academics/class-subjects/').then(r=>r.data) });
  const csList = classSubjects?.results || classSubjects || [];

  const [form, setForm] = useState({
    title:         initial?.title         || '',
    description:   initial?.description   || '',
    class_subject: initial?.class_subject || '',
    due_date:      initial?.due_date?.slice(0,16) || '',
    max_marks:     initial?.max_marks     || 100,
  });
  const set = (k:string,v:any)=>setForm(p=>({...p,[k]:v}));

  return (
    <form onSubmit={e=>{e.preventDefault();onSave(form);}} style={{ display:'flex',flexDirection:'column',gap:'0.875rem' }}>
      <div className="form-group">
        <label className="form-label">Title *</label>
        <input className="input" required value={form.title} onChange={e=>set('title',e.target.value)} placeholder="Assignment title" />
      </div>
      <div className="form-group">
        <label className="form-label">Description</label>
        <textarea className="input" rows={3} value={form.description} onChange={e=>set('description',e.target.value)} placeholder="Assignment instructions…" style={{ resize:'vertical' }} />
      </div>
      <div className="form-group">
        <label className="form-label">Class Subject *</label>
        <select className="input" value={form.class_subject} onChange={e=>set('class_subject',e.target.value)} style={{ appearance:'auto' }} required>
          <option value="">— Select Subject —</option>
          {csList.map((cs:any)=>(<option key={cs.id} value={cs.id}>{cs.subject_name} ({cs.class_group_name})</option>))}
        </select>
      </div>
      <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'0.75rem' }}>
        <div className="form-group">
          <label className="form-label">Due Date & Time *</label>
          <input className="input" type="datetime-local" required value={form.due_date} onChange={e=>set('due_date',e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Max Marks</label>
          <input className="input" type="number" min={1} max={1000} value={form.max_marks} onChange={e=>set('max_marks',+e.target.value)} />
        </div>
      </div>
      <div style={{ display:'flex',gap:'0.75rem',justifyContent:'flex-end',marginTop:'0.5rem' }}>
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary">{initial?'Save Changes':'Create Assignment'}</button>
      </div>
    </form>
  );
}

export default function AdminAssignmentsPage() {
  const [modal, setModal]       = useState<'add'|'edit'|null>(null);
  const [selected, setSelected] = useState<any>(null);
  const qc                      = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['all-assignments'],
    queryFn: () => api.get('/assignments/assignments/').then(r=>r.data),
  });

  const createMut = useMutation({ mutationFn:(d:any)=>api.post('/assignments/assignments/',d), onSuccess:()=>{qc.invalidateQueries({queryKey:['all-assignments']});setModal(null);} });
  const updateMut = useMutation({ mutationFn:({id,d}:{id:string;d:any})=>api.patch(`/assignments/assignments/${id}/`,d), onSuccess:()=>{qc.invalidateQueries({queryKey:['all-assignments']});setModal(null);} });
  const deleteMut = useMutation({ mutationFn:(id:string)=>api.delete(`/assignments/assignments/${id}/`), onSuccess:()=>qc.invalidateQueries({queryKey:['all-assignments']}) });

  const list = data?.results || data || [];
  const now  = new Date();
  const overdue = list.filter((a:any)=>new Date(a.due_date)<now);
  const active  = list.filter((a:any)=>new Date(a.due_date)>=now);

  const cols = [
    { key:'title', header:'Assignment', render:(a:any)=>(
      <div>
        <p style={{ fontSize:'0.8125rem',fontWeight:600,color:'var(--txt-primary)' }}>{a.title}</p>
        <p style={{ fontSize:'0.75rem',color:'var(--txt-muted)' }}>{a.class_subject_name||'—'}</p>
      </div>) },
    { key:'due_date', header:'Due Date', render:(a:any)=>{
      const late=new Date(a.due_date)<now;
      return <span style={{ fontSize:'0.8rem',fontWeight:500,color:late?'var(--danger)':'var(--txt-primary)' }}>
        {new Date(a.due_date).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}
        {late && <span className="badge badge-red" style={{ marginLeft:'0.375rem' }}>Overdue</span>}
      </span>;
    }},
    { key:'max_marks', header:'Marks', render:(a:any)=><span style={{ fontSize:'0.8rem',fontWeight:700,color:'#818CF8' }}>{a.max_marks}</span> },
    { key:'submission_count', header:'Submissions', render:(a:any)=>(
      <span style={{ display:'flex',alignItems:'center',gap:'0.375rem',fontSize:'0.8rem',color:'var(--txt-secondary)' }}>
        <CheckCircle size={13} style={{ color:'var(--success)' }} />{a.submission_count??0}
      </span>) },
  ];

  return (
    <div style={{ display:'flex',flexDirection:'column',gap:'1.5rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display:'flex',alignItems:'center',gap:'0.5rem' }}>
            <FileText size={20} style={{ color:'#818CF8' }} /> Assignments Management
          </h1>
          <p className="page-subtitle">Create and manage assignments for all classes</p>
        </div>
        <button className="btn btn-primary" onClick={()=>{setSelected(null);setModal('add');}}>
          <Plus size={15} /> Create Assignment
        </button>
      </div>

      <div className="stats-grid">
        <StatCard title="Total" value={list.length} icon={<FileText size={18}/>} color="admin" delay={0} />
        <StatCard title="Active" value={active.length} icon={<Clock size={18}/>} color="success" delay={0.05} />
        <StatCard title="Overdue" value={overdue.length} icon={<Clock size={18}/>} color="danger" delay={0.1} />
      </div>

      <DataTable columns={cols} data={list} isLoading={isLoading}
        emptyMessage="No assignments. Create one above."
        actions={(a)=>(
          <div style={{ display:'flex',gap:'0.375rem' }}>
            <button className="btn btn-sm btn-secondary" style={{ padding:'0.3rem 0.5rem' }} onClick={()=>{setSelected(a);setModal('edit');}}>
              <Edit2 size={13}/>
            </button>
            <button className="btn btn-sm btn-danger" style={{ padding:'0.3rem 0.5rem' }}
              onClick={()=>{ if(window.confirm('Delete assignment?')) deleteMut.mutate(a.id); }}>
              <Trash2 size={13}/>
            </button>
          </div>
        )}
      />

      <Modal isOpen={!!modal} onClose={()=>setModal(null)}
        title={modal==='edit'?'Edit Assignment':'Create Assignment'}
        subtitle="Fill in assignment details for students">
        <AssignmentForm
          initial={modal==='edit'?selected:undefined}
          onSave={(d)=>{ if(modal==='edit') updateMut.mutate({id:selected.id,d}); else createMut.mutate(d); }}
          onClose={()=>setModal(null)}
        />
      </Modal>
    </div>
  );
}
