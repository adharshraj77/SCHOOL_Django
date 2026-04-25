import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Clock, Plus, Edit2, Trash2 } from 'lucide-react';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import api from '../../lib/api';

const DAYS = ['monday','tuesday','wednesday','thursday','friday','saturday'] as const;

function SlotForm({ initial, onSave, onClose }: { initial?: any; onSave: (d:any)=>void; onClose:()=>void }) {
  const { data: classSubjects } = useQuery({ queryKey:['cs-for-tt'], queryFn:()=>api.get('/academics/class-subjects/').then(r=>r.data) });
  const { data: sections }      = useQuery({ queryKey:['sections-for-tt'], queryFn:()=>api.get('/academics/sections/').then(r=>r.data) });

  const csList = classSubjects?.results || classSubjects || [];
  const secList = sections?.results || sections || [];

  const [form, setForm] = useState({
    day:           initial?.day           || 'monday',
    start_time:    initial?.start_time    || '09:00',
    end_time:      initial?.end_time      || '10:00',
    class_subject: initial?.class_subject || '',
    section:       initial?.section       || '',
    room:          initial?.room          || '',
  });
  const set = (k:string,v:any)=>setForm(p=>({...p,[k]:v}));

  return (
    <form onSubmit={e=>{e.preventDefault();onSave(form);}} style={{ display:'flex',flexDirection:'column',gap:'0.875rem' }}>
      <div className="form-group">
        <label className="form-label">Day</label>
        <select className="input" value={form.day} onChange={e=>set('day',e.target.value)} style={{ appearance:'auto' }}>
          {DAYS.map(d=><option key={d} value={d}>{d.charAt(0).toUpperCase()+d.slice(1)}</option>)}
        </select>
      </div>

      <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'0.75rem' }}>
        <div className="form-group">
          <label className="form-label">Start Time</label>
          <input className="input" type="time" value={form.start_time} onChange={e=>set('start_time',e.target.value)} required />
        </div>
        <div className="form-group">
          <label className="form-label">End Time</label>
          <input className="input" type="time" value={form.end_time} onChange={e=>set('end_time',e.target.value)} required />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Class Subject</label>
        <select className="input" value={form.class_subject} onChange={e=>set('class_subject',e.target.value)} style={{ appearance:'auto' }} required>
          <option value="">— Select —</option>
          {csList.map((cs:any)=>(<option key={cs.id} value={cs.id}>{cs.subject_name} ({cs.class_group_name})</option>))}
        </select>
      </div>

      <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'0.75rem' }}>
        <div className="form-group">
          <label className="form-label">Section</label>
          <select className="input" value={form.section} onChange={e=>set('section',e.target.value)} style={{ appearance:'auto' }}>
            <option value="">— Any —</option>
            {secList.map((s:any)=>(<option key={s.id} value={s.id}>{s.name}</option>))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Room / Location</label>
          <input className="input" value={form.room} onChange={e=>set('room',e.target.value)} placeholder="Room 101" />
        </div>
      </div>

      <div style={{ display:'flex',gap:'0.75rem',justifyContent:'flex-end',marginTop:'0.5rem' }}>
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary">{initial?'Save Changes':'Add Slot'}</button>
      </div>
    </form>
  );
}

export default function AdminTimetablePage() {
  const [dayFilter, setDayFilter] = useState('');
  const [modal, setModal]         = useState<'add'|'edit'|null>(null);
  const [selected, setSelected]   = useState<any>(null);
  const qc                        = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['timetable-admin', dayFilter],
    queryFn: () => api.get('/academics/timetable/', { params: { day: dayFilter || undefined } }).then(r => r.data),
  });

  const createMut = useMutation({
    mutationFn: (d:any) => api.post('/academics/timetable/', d),
    onSuccess: () => { qc.invalidateQueries({ queryKey:['timetable-admin'] }); setModal(null); },
  });
  const updateMut = useMutation({
    mutationFn: ({id,d}:{id:string;d:any}) => api.patch(`/academics/timetable/${id}/`, d),
    onSuccess: () => { qc.invalidateQueries({ queryKey:['timetable-admin'] }); setModal(null); },
  });
  const deleteMut = useMutation({
    mutationFn: (id:string) => api.delete(`/academics/timetable/${id}/`),
    onSuccess: () => qc.invalidateQueries({ queryKey:['timetable-admin'] }),
  });

  const slots = data?.results || data || [];

  const dayColor: Record<string,string> = {
    monday:'badge-purple', tuesday:'badge-blue', wednesday:'badge-teal',
    thursday:'badge-sky', friday:'badge-yellow', saturday:'badge-red'
  };

  const cols = [
    { key:'day', header:'Day', render:(s:any)=><span className={`badge ${dayColor[s.day||'']||'badge-blue'}`}>{s.day}</span> },
    { key:'time', header:'Time', render:(s:any)=><span style={{fontSize:'0.8125rem',fontWeight:600,color:'var(--txt-primary)'}}>{s.start_time} – {s.end_time}</span> },
    { key:'class_subject', header:'Subject', render:(s:any)=><span style={{fontSize:'0.8rem',fontWeight:600,color:'var(--txt-primary)'}}>{s.class_subject_name||'—'}</span> },
    { key:'section', header:'Section', render:(s:any)=><span style={{fontSize:'0.8rem',color:'var(--txt-secondary)'}}>{s.section_name||'—'}</span> },
    { key:'teacher', header:'Teacher', render:(s:any)=><span style={{fontSize:'0.8rem',color:'var(--txt-secondary)'}}>{s.teacher_name||'—'}</span> },
    { key:'room', header:'Room', render:(s:any)=><span style={{fontSize:'0.8rem',color:'var(--txt-muted)'}}>{s.room||'—'}</span> },
  ];

  return (
    <div style={{ display:'flex',flexDirection:'column',gap:'1.5rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display:'flex',alignItems:'center',gap:'0.5rem' }}>
            <Clock size={20} style={{ color:'#818CF8' }} /> Timetable Management
          </h1>
          <p className="page-subtitle">Create and assign class schedules to teachers and sections</p>
        </div>
        <button className="btn btn-primary" onClick={()=>{setSelected(null);setModal('add');}}>
          <Plus size={15} /> Add Slot
        </button>
      </div>

      {/* Day filter */}
      <div className="tabs">
        {['','monday','tuesday','wednesday','thursday','friday','saturday'].map(d => (
          <button key={d} className={`tab ${dayFilter===d?'active':''}`} onClick={()=>setDayFilter(d)}>
            {d ? d.charAt(0).toUpperCase()+d.slice(1,3) : 'All'}
          </button>
        ))}
      </div>

      <DataTable
        columns={cols}
        data={slots}
        isLoading={isLoading}
        emptyMessage="No timetable slots. Click Add Slot to create one."
        actions={(s) => (
          <div style={{ display:'flex',gap:'0.375rem' }}>
            <button className="btn btn-sm btn-secondary" style={{ padding:'0.3rem 0.5rem' }}
              onClick={()=>{setSelected(s);setModal('edit');}}>
              <Edit2 size={13} />
            </button>
            <button className="btn btn-sm btn-danger" style={{ padding:'0.3rem 0.5rem' }}
              onClick={()=>{ if(window.confirm('Delete this slot?')) deleteMut.mutate(s.id); }}>
              <Trash2 size={13} />
            </button>
          </div>
        )}
      />

      <Modal isOpen={!!modal} onClose={()=>setModal(null)}
        title={modal==='edit'?'Edit Timetable Slot':'Add Timetable Slot'}
        subtitle="Assign a class subject to a day and time">
        <SlotForm
          initial={modal==='edit'?selected:undefined}
          onSave={(d)=>{ if(modal==='edit') updateMut.mutate({id:selected.id,d}); else createMut.mutate(d); }}
          onClose={()=>setModal(null)}
        />
      </Modal>
    </div>
  );
}
