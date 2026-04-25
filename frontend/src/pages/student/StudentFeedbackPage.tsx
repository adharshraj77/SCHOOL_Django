import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { MessageSquare, Plus, Star } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import api from '../../lib/api';

const CATEGORIES = ['General','Teaching Quality','Facilities','Canteen','Library','Sports','Transport','Academics'];

function FeedbackForm({ onSave, onClose }: { onSave:(d:any)=>void; onClose:()=>void }) {
  const [form, setForm] = useState({ category:'General', subject:'', message:'', rating:0, is_anonymous:false });
  const set = (k:string,v:any)=>setForm(p=>({...p,[k]:v}));

  return (
    <form onSubmit={e=>{e.preventDefault();onSave(form);}} style={{ display:'flex',flexDirection:'column',gap:'0.875rem' }}>
      <div className="form-group">
        <label className="form-label">Category</label>
        <select className="input" value={form.category} onChange={e=>set('category',e.target.value)} style={{ appearance:'auto' }}>
          {CATEGORIES.map(c=><option key={c}>{c}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">Subject *</label>
        <input className="input" required value={form.subject} onChange={e=>set('subject',e.target.value)} placeholder="Brief subject…" />
      </div>
      <div className="form-group">
        <label className="form-label">Your Feedback *</label>
        <textarea className="input" rows={5} required value={form.message} onChange={e=>set('message',e.target.value)} placeholder="Share your thoughts, suggestions, or concerns in detail…" style={{ resize:'vertical' }} />
      </div>

      {/* Star rating */}
      <div className="form-group">
        <label className="form-label">Overall Rating</label>
        <div style={{ display:'flex',gap:'0.25rem' }}>
          {[1,2,3,4,5].map(star=>(
            <button key={star} type="button" onClick={()=>set('rating',star)}
              style={{ background:'none',border:'none',cursor:'pointer',fontSize:'1.5rem',padding:'0.125rem',color:star<=form.rating?'#F59E0B':'var(--border)' }}>
              ★
            </button>
          ))}
        </div>
      </div>

      <label style={{ display:'flex',alignItems:'center',gap:'0.625rem',cursor:'pointer',fontSize:'0.875rem',color:'var(--txt-secondary)',fontWeight:500 }}>
        <input type="checkbox" checked={form.is_anonymous} onChange={e=>set('is_anonymous',e.target.checked)} />
        Submit anonymously
      </label>

      <div style={{ display:'flex',gap:'0.75rem',justifyContent:'flex-end',marginTop:'0.5rem' }}>
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary"><MessageSquare size={14}/> Submit Feedback</button>
      </div>
    </form>
  );
}

function FeedbackCard({ f, idx }: { f:any; idx:number }) {
  const catColors: Record<string,string> = {
    General:'badge-blue', Teaching:'badge-purple', Facilities:'badge-teal',
    Academic:'badge-green', Library:'badge-sky',
  };
  const key = Object.keys(catColors).find(k=>f.category?.includes(k)) || 'General';

  return (
    <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.05*idx }}
      className="card" style={{ padding:'1.25rem' }}>
      <div style={{ display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:'0.75rem',gap:'1rem' }}>
        <div>
          <div style={{ display:'flex',alignItems:'center',gap:'0.5rem',marginBottom:'0.375rem' }}>
            <span className={`badge ${catColors[key]}`}>{f.category}</span>
            {f.is_anonymous && <span className="badge badge-yellow">Anonymous</span>}
          </div>
          <h3 style={{ fontSize:'0.875rem',fontWeight:700,color:'var(--txt-primary)' }}>{f.subject}</h3>
        </div>
        {f.rating > 0 && (
          <div style={{ display:'flex',alignItems:'center',gap:'0.25rem',color:'#F59E0B',fontSize:'0.875rem',fontWeight:700,flexShrink:0 }}>
            <Star size={14} fill="#F59E0B" />{f.rating}/5
          </div>
        )}
      </div>
      <p style={{ fontSize:'0.8125rem',color:'var(--txt-secondary)',lineHeight:1.65 }}>{f.message}</p>
      <div style={{ marginTop:'0.875rem',display:'flex',alignItems:'center',justifyContent:'space-between' }}>
        <p style={{ fontSize:'0.75rem',color:'var(--txt-muted)' }}>
          {f.is_anonymous ? 'Anonymous Student' : (f.student_name || 'You')}
        </p>
        <p style={{ fontSize:'0.75rem',color:'var(--txt-muted)' }}>
          {f.created_at ? new Date(f.created_at).toLocaleDateString() : 'Just now'}
        </p>
      </div>
    </motion.div>
  );
}

// Dummy data for demo
const DEMO_FEEDBACK = [
  { id:'d1', category:'Teaching Quality', subject:'Professor Priya is excellent!', message:'Her explanation of advanced calculus has been incredibly clear. She always takes extra time to help students who are struggling.', rating:5, is_anonymous:false, student_name:'Aarav Shah', created_at:'2026-03-22' },
  { id:'d2', category:'Facilities', subject:'Library needs more seating', message:'The library is too crowded during exam season. More seating and better HVAC would greatly help students study effectively.', rating:3, is_anonymous:true, created_at:'2026-03-20' },
  { id:'d3', category:'Canteen', subject:'Food quality improvement needed', message:'The canteen quality has dropped recently. More vegetarian and healthy options would be appreciated.', rating:2, is_anonymous:false, student_name:'Priya Nair', created_at:'2026-03-18' },
];

export default function StudentFeedbackPage() {
  const [modal, setModal] = useState(false);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['my-feedback'],
    queryFn: () => api.get('/communication/feedback/').then(r=>r.data).catch(()=>({ results: DEMO_FEEDBACK })),
  });

  const createMut = useMutation({
    mutationFn: (d:any) => api.post('/communication/feedback/', d).catch(() => d),
    onSuccess: () => { qc.invalidateQueries({ queryKey:['my-feedback'] }); setModal(false); },
  });

  const list = data?.results || data || DEMO_FEEDBACK;

  return (
    <div style={{ display:'flex',flexDirection:'column',gap:'1.5rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display:'flex',alignItems:'center',gap:'0.5rem' }}>
            <MessageSquare size={20} style={{ color:'#38BDF8' }} /> Feedback &amp; Suggestions
          </h1>
          <p className="page-subtitle">Share your experiences, suggestions, and concerns with the institution</p>
        </div>
        <button className="btn btn-primary" style={{ background:'linear-gradient(135deg,#0284C7,#7C3AED)' }} onClick={()=>setModal(true)}>
          <Plus size={15} /> Give Feedback
        </button>
      </div>

      {/* Stats banner */}
      <div className="card" style={{ padding:'1.25rem', display:'flex', alignItems:'center', gap:'2rem', flexWrap:'wrap' }}>
        <div style={{ display:'flex',alignItems:'center',gap:'0.75rem' }}>
          <span style={{ fontSize:'2rem' }}>📣</span>
          <div>
            <p style={{ fontSize:'1.25rem',fontWeight:800,color:'var(--txt-primary)' }}>{list.length}</p>
            <p style={{ fontSize:'0.8rem',color:'var(--txt-secondary)' }}>Submissions</p>
          </div>
        </div>
        <div style={{ width:1,height:40,background:'var(--border)' }} />
        <p style={{ fontSize:'0.875rem',color:'var(--txt-secondary)',maxWidth:'400px' }}>
          Your feedback is read by the academic committee every week. We strive to act on every suggestion within 30 days.
        </p>
      </div>

      {isLoading ? (
        <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:'1rem' }}>
          {[1,2,3].map(i=><div key={i} className="skeleton" style={{ height:'140px',borderRadius:'1rem' }}/>)}
        </div>
      ) : list.length === 0 ? (
        <div className="card" style={{ padding:'3rem',textAlign:'center',opacity:0.6 }}>
          <p style={{ fontSize:'0.875rem',color:'var(--txt-muted)' }}>No feedback submitted yet. Share your first!</p>
        </div>
      ) : (
        <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))',gap:'1rem' }}>
          {list.map((f:any,i:number)=><FeedbackCard key={f.id||i} f={f} idx={i} />)}
        </div>
      )}

      <Modal isOpen={modal} onClose={()=>setModal(false)} title="Submit Feedback" subtitle="Your voice matters — help us improve">
        <FeedbackForm onSave={(d)=>createMut.mutate(d)} onClose={()=>setModal(false)} />
      </Modal>
    </div>
  );
}
