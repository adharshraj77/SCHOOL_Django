import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Award, Download, Printer, User, GraduationCap } from 'lucide-react';

type CertType = 'bonafide' | 'character' | 'transfer';

const CERT_CONFIG: Record<CertType, { title: string; color: string }> = {
  bonafide:  { title: 'Bonafide Certificate', color: '#6C63FF' },
  character: { title: 'Character Certificate', color: '#10B981' },
  transfer:  { title: 'Transfer Certificate',  color: '#0EA5E9' },
};

export default function AdminCertificatesPage() {
  const [certType, setCertType] = useState<CertType>('bonafide');
  const [form, setForm] = useState({ name:'', class_name:'', roll:'', father:'', dob:'', admission_date:'', leaving_date:'', reason:'', conduct:'' });
  const [showPreview, setShowPreview] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handlePrint = () => {
    const content = printRef.current;
    if (!content) return;
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`
      <html><head><title>${CERT_CONFIG[certType].title}</title>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800&display=swap" rel="stylesheet">
      <style>
        *{margin:0;padding:0;box-sizing:border-box}
        body{font-family:'Outfit',sans-serif;padding:40px}
        @media print{body{padding:20px}}
      </style></head><body>${content.innerHTML}</body></html>`);
    win.document.close();
    setTimeout(() => { win.print(); }, 500);
  };

  const today = new Date().toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' });

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'1.5rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title"><Award size={20} style={{ color:'#6C63FF' }} /> Certificate Generation</h1>
          <p className="page-subtitle">Generate bonafide, character, and transfer certificates</p>
        </div>
      </div>

      {/* Type selector */}
      <div className="tabs">
        {(['bonafide','character','transfer'] as CertType[]).map(t => (
          <button key={t} className={`tab ${certType===t?'active':''}`} onClick={()=>{setCertType(t);setShowPreview(false);}}>
            {CERT_CONFIG[t].title}
          </button>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns: showPreview ? '1fr 1.5fr' : '1fr', gap:'1.5rem' }}>
        {/* Form */}
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} className="card" style={{ padding:'1.5rem' }}>
          <h3 style={{ fontSize:'0.9375rem', fontWeight:700, color:'var(--txt-primary)', marginBottom:'1.25rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <User size={16} style={{ color: CERT_CONFIG[certType].color }} /> Student Details
          </h3>
          <div style={{ display:'flex', flexDirection:'column', gap:'0.875rem' }}>
            <div className="form-group">
              <label className="form-label">Student Name</label>
              <input className="input" value={form.name} onChange={e=>set('name',e.target.value)} placeholder="e.g. Aarav Shah" />
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem' }}>
              <div className="form-group">
                <label className="form-label">Class</label>
                <input className="input" value={form.class_name} onChange={e=>set('class_name',e.target.value)} placeholder="e.g. Class 10-A" />
              </div>
              <div className="form-group">
                <label className="form-label">Roll No.</label>
                <input className="input" value={form.roll} onChange={e=>set('roll',e.target.value)} placeholder="e.g. 15" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Father's / Guardian's Name</label>
              <input className="input" value={form.father} onChange={e=>set('father',e.target.value)} placeholder="e.g. Mr. Rajesh Shah" />
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem' }}>
              <div className="form-group">
                <label className="form-label">Date of Birth</label>
                <input className="input" type="date" value={form.dob} onChange={e=>set('dob',e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Date of Admission</label>
                <input className="input" type="date" value={form.admission_date} onChange={e=>set('admission_date',e.target.value)} />
              </div>
            </div>
            {certType === 'transfer' && (
              <>
                <div className="form-group">
                  <label className="form-label">Date of Leaving</label>
                  <input className="input" type="date" value={form.leaving_date} onChange={e=>set('leaving_date',e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Reason for Leaving</label>
                  <input className="input" value={form.reason} onChange={e=>set('reason',e.target.value)} placeholder="e.g. Family relocation" />
                </div>
              </>
            )}
            {(certType === 'character' || certType === 'transfer') && (
              <div className="form-group">
                <label className="form-label">Conduct & Character</label>
                <select className="input" value={form.conduct} onChange={e=>set('conduct',e.target.value)} style={{ appearance:'auto' }}>
                  <option value="">— Select —</option>
                  <option value="Excellent">Excellent</option>
                  <option value="Very Good">Very Good</option>
                  <option value="Good">Good</option>
                  <option value="Satisfactory">Satisfactory</option>
                </select>
              </div>
            )}
            <div style={{ display:'flex', gap:'0.75rem', marginTop:'0.5rem' }}>
              <button className="btn btn-primary" onClick={()=>setShowPreview(true)} disabled={!form.name || !form.class_name}>
                <GraduationCap size={15} /> Preview Certificate
              </button>
            </div>
          </div>
        </motion.div>

        {/* Preview */}
        {showPreview && (
          <motion.div initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
            <div style={{ display:'flex', gap:'0.75rem', justifyContent:'flex-end' }}>
              <button className="btn btn-secondary" onClick={handlePrint}><Printer size={15} /> Print</button>
              <button className="btn btn-primary" onClick={handlePrint}><Download size={15} /> Download</button>
            </div>
            <div ref={printRef} style={{
              background:'#fff', color:'#1a1a2e', padding:'3rem', borderRadius:'0.75rem',
              border:'3px double #1a1a2e', position:'relative', minHeight:'600px',
              fontFamily:"'Outfit', serif"
            }}>
              {/* Decorative border */}
              <div style={{ position:'absolute', inset:'8px', border:'1.5px solid #c9a961', borderRadius:'4px', pointerEvents:'none' }} />
              
              {/* Header */}
              <div style={{ textAlign:'center', marginBottom:'2rem', paddingTop:'0.5rem' }}>
                <p style={{ fontSize:'0.75rem', letterSpacing:'0.15em', textTransform:'uppercase', color:'#666', marginBottom:'0.25rem' }}>Affiliated to CBSE, New Delhi</p>
                <h1 style={{ fontSize:'1.75rem', fontWeight:800, color:'#1a1a2e', letterSpacing:'0.02em' }}>Delhi Public School</h1>
                <p style={{ fontSize:'0.8125rem', color:'#555', marginTop:'0.15rem' }}>Vasant Kunj, New Delhi — 110070</p>
                <div style={{ width:'60px', height:'3px', background:'linear-gradient(90deg,transparent,#c9a961,transparent)', margin:'1rem auto' }} />
                <h2 style={{ fontSize:'1.25rem', fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', color: CERT_CONFIG[certType].color }}>
                  {CERT_CONFIG[certType].title}
                </h2>
                <p style={{ fontSize:'0.75rem', color:'#888', marginTop:'0.25rem' }}>Serial No.: DPSVK/{new Date().getFullYear()}/{Math.floor(Math.random()*9000)+1000}</p>
              </div>

              {/* Body */}
              <div style={{ fontSize:'0.9375rem', lineHeight:2, color:'#333', padding:'0 1rem' }}>
                {certType === 'bonafide' && (
                  <p>This is to certify that <strong>{form.name || '___________'}</strong>, 
                  {form.father ? <> son/daughter of <strong>{form.father}</strong></> : ''}, 
                  is a bonafide student of this institution, currently studying in <strong>{form.class_name || '___________'}</strong>
                  {form.roll ? <> bearing Roll No. <strong>{form.roll}</strong></> : ''}.
                  {form.dob ? <> Date of birth as per school records is <strong>{new Date(form.dob).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}</strong>.</> : ''}
                  <br/><br/>
                  This certificate is issued upon request for official purposes.</p>
                )}
                {certType === 'character' && (
                  <p>This is to certify that <strong>{form.name || '___________'}</strong>,
                  {form.father ? <> son/daughter of <strong>{form.father}</strong></> : ''},
                  has been a student of this school in <strong>{form.class_name || '___________'}</strong>.
                  <br/><br/>
                  During the period of study, the student's conduct and character has been found to be <strong>{form.conduct || '___________'}</strong>.
                  The student bears a good moral character and has not been involved in any disciplinary action.
                  <br/><br/>
                  We wish the student all the best for future endeavours.</p>
                )}
                {certType === 'transfer' && (
                  <p>This is to certify that <strong>{form.name || '___________'}</strong>,
                  {form.father ? <> son/daughter of <strong>{form.father}</strong></> : ''},
                  was a student of this institution in <strong>{form.class_name || '___________'}</strong>.
                  {form.dob ? <><br/>Date of Birth: <strong>{new Date(form.dob).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}</strong></> : ''}
                  {form.admission_date ? <><br/>Date of Admission: <strong>{new Date(form.admission_date).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}</strong></> : ''}
                  {form.leaving_date ? <><br/>Date of Leaving: <strong>{new Date(form.leaving_date).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}</strong></> : ''}
                  {form.reason ? <><br/>Reason: <strong>{form.reason}</strong></> : ''}
                  <br/>Conduct & Character: <strong>{form.conduct || '___________'}</strong>
                  <br/><br/>
                  All dues have been cleared. The student is free to join any other institution.</p>
                )}
              </div>

              {/* Footer signatures */}
              <div style={{ display:'flex', justifyContent:'space-between', marginTop:'4rem', padding:'0 1rem' }}>
                <div style={{ textAlign:'center' }}>
                  <div style={{ width:'120px', borderTop:'1px solid #999', marginBottom:'0.25rem' }} />
                  <p style={{ fontSize:'0.75rem', color:'#666' }}>Class Teacher</p>
                </div>
                <div style={{ textAlign:'center' }}>
                  <p style={{ fontSize:'0.75rem', color:'#888' }}>Date: {today}</p>
                </div>
                <div style={{ textAlign:'center' }}>
                  <div style={{ width:'120px', borderTop:'1px solid #999', marginBottom:'0.25rem' }} />
                  <p style={{ fontSize:'0.75rem', color:'#666' }}>Principal</p>
                  <p style={{ fontSize:'0.65rem', color:'#999' }}>School Seal</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
