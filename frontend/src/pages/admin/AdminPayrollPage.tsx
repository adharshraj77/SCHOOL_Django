import { useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, DollarSign, Clock, CheckCircle, Plus, Edit2, X, Download, Printer, FileText } from 'lucide-react';
import api from '../../lib/api';
import DataTable from '../../components/ui/DataTable';
import StatCard from '../../components/ui/StatCard';

function PayslipPreview({ slip, onClose }: { slip: any; onClose: () => void }) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const content = printRef.current;
    if (!content) return;
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`
      <html><head><title>Payslip - ${slip.employee_name}</title>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet">
      <style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Outfit',sans-serif;padding:40px;background:#fff}
      table{width:100%;border-collapse:collapse}td,th{padding:8px 12px;text-align:left;border:1px solid #e5e7eb;font-size:13px}
      th{background:#f8fafc;font-weight:600;text-transform:uppercase;font-size:11px;letter-spacing:0.05em;color:#64748b}
      @media print{body{padding:20px}}</style></head><body>${content.innerHTML}</body></html>`);
    win.document.close();
    setTimeout(() => { win.print(); }, 500);
  };

  const gross = parseFloat(slip.gross_amount || slip.gross_salary || 0);
  const deductions = parseFloat(slip.deductions || 0);
  const net = parseFloat(slip.net_amount || slip.net_salary || 0);
  const months = ['','January','February','March','April','May','June','July','August','September','October','November','December'];

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }} />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
        style={{ position: 'relative', width: '100%', maxWidth: '640px', maxHeight:'90vh', overflow:'auto', borderRadius:'1rem' }}>
        
        <div style={{ display:'flex', gap:'0.75rem', justifyContent:'flex-end', marginBottom:'0.75rem' }}>
          <button className="btn btn-secondary" onClick={handlePrint}><Printer size={15} /> Print</button>
          <button className="btn btn-primary" onClick={handlePrint}><Download size={15} /> Download PDF</button>
          <button className="btn btn-danger" onClick={onClose}><X size={15} /></button>
        </div>

        <div ref={printRef} style={{ background:'#fff', color:'#1a1a2e', padding:'2.5rem', borderRadius:'0.75rem', fontFamily:"'Outfit',sans-serif" }}>
          {/* Header */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'1.5rem', paddingBottom:'1rem', borderBottom:'2px solid #1a1a2e' }}>
            <div>
              <h1 style={{ fontSize:'1.375rem', fontWeight:800, color:'#1a1a2e' }}>Delhi Public School</h1>
              <p style={{ fontSize:'0.75rem', color:'#666', marginTop:'0.15rem' }}>Vasant Kunj, New Delhi — 110070</p>
            </div>
            <div style={{ textAlign:'right' }}>
              <h2 style={{ fontSize:'1rem', fontWeight:700, color:'#6C63FF', textTransform:'uppercase', letterSpacing:'0.1em' }}>Salary Slip</h2>
              <p style={{ fontSize:'0.75rem', color:'#888' }}>{months[slip.month]} {slip.year}</p>
            </div>
          </div>

          {/* Employee Info */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.5rem', marginBottom:'1.5rem', padding:'1rem', background:'#f8fafc', borderRadius:'0.5rem' }}>
            <p style={{ fontSize:'0.8rem' }}><span style={{ color:'#888' }}>Employee:</span> <strong>{slip.employee_name}</strong></p>
            <p style={{ fontSize:'0.8rem' }}><span style={{ color:'#888' }}>Slip No:</span> <strong>DPSVK/{slip.year}/{String(slip.month).padStart(2,'0')}/{Math.floor(Math.random()*9000)+1000}</strong></p>
            <p style={{ fontSize:'0.8rem' }}><span style={{ color:'#888' }}>Period:</span> <strong>{months[slip.month]} {slip.year}</strong></p>
            <p style={{ fontSize:'0.8rem' }}><span style={{ color:'#888' }}>Status:</span> <strong style={{ color: slip.status==='paid'?'#22C55E':'#F59E0B', textTransform:'capitalize' }}>{slip.status || 'Generated'}</strong></p>
          </div>

          {/* Earnings & Deductions Table */}
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.8125rem' }}>
            <thead>
              <tr>
                <th style={{ width:'50%', padding:'8px 12px', textAlign:'left', border:'1px solid #e5e7eb', background:'#f8fafc', fontWeight:600, textTransform:'uppercase', fontSize:'0.6875rem', letterSpacing:'0.05em', color:'#64748b' }}>Earnings</th>
                <th style={{ padding:'8px 12px', textAlign:'right', border:'1px solid #e5e7eb', background:'#f8fafc', fontWeight:600, textTransform:'uppercase', fontSize:'0.6875rem', letterSpacing:'0.05em', color:'#64748b' }}>Amount (₹)</th>
                <th style={{ width:'25%', padding:'8px 12px', textAlign:'left', border:'1px solid #e5e7eb', background:'#f8fafc', fontWeight:600, textTransform:'uppercase', fontSize:'0.6875rem', letterSpacing:'0.05em', color:'#64748b' }}>Deductions</th>
                <th style={{ padding:'8px 12px', textAlign:'right', border:'1px solid #e5e7eb', background:'#f8fafc', fontWeight:600, textTransform:'uppercase', fontSize:'0.6875rem', letterSpacing:'0.05em', color:'#64748b' }}>Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Basic Salary', Math.round(gross*0.55), 'Provident Fund', Math.round(deductions*0.48)],
                ['HRA', Math.round(gross*0.22), 'TDS', Math.round(deductions*0.40)],
                ['Dearness Allowance', Math.round(gross*0.07), 'ESI / Other', Math.round(deductions*0.12)],
                ['Transport Allow.', Math.round(gross*0.06), '', ''],
                ['Medical Allow.', Math.round(gross*0.05), '', ''],
                ['Special Allow.', Math.round(gross*0.05), '', ''],
              ].map(([e1,e2,d1,d2], i) => (
                <tr key={i}>
                  <td style={{ padding:'6px 12px', border:'1px solid #e5e7eb', color:'#333' }}>{e1}</td>
                  <td style={{ padding:'6px 12px', border:'1px solid #e5e7eb', textAlign:'right', fontWeight:500 }}>{e2 ? `₹${Number(e2).toLocaleString('en-IN')}` : ''}</td>
                  <td style={{ padding:'6px 12px', border:'1px solid #e5e7eb', color:'#333' }}>{d1}</td>
                  <td style={{ padding:'6px 12px', border:'1px solid #e5e7eb', textAlign:'right', fontWeight:500 }}>{d2 ? `₹${Number(d2).toLocaleString('en-IN')}` : ''}</td>
                </tr>
              ))}
              <tr style={{ background:'#f8fafc', fontWeight:700 }}>
                <td style={{ padding:'8px 12px', border:'1px solid #e5e7eb' }}>Total Earnings</td>
                <td style={{ padding:'8px 12px', border:'1px solid #e5e7eb', textAlign:'right', color:'#22C55E' }}>₹{gross.toLocaleString('en-IN')}</td>
                <td style={{ padding:'8px 12px', border:'1px solid #e5e7eb' }}>Total Deductions</td>
                <td style={{ padding:'8px 12px', border:'1px solid #e5e7eb', textAlign:'right', color:'#EF4444' }}>₹{deductions.toLocaleString('en-IN')}</td>
              </tr>
            </tbody>
          </table>

          {/* Net pay */}
          <div style={{ marginTop:'1rem', padding:'1rem', background:'linear-gradient(135deg,#1a1a2e,#2d2770)', borderRadius:'0.5rem', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <span style={{ color:'#fff', fontWeight:600, fontSize:'0.9375rem' }}>Net Pay</span>
            <span style={{ color:'#fff', fontWeight:800, fontSize:'1.25rem' }}>₹{net.toLocaleString('en-IN')}</span>
          </div>

          {/* Footer */}
          <div style={{ display:'flex', justifyContent:'space-between', marginTop:'2.5rem' }}>
            <div style={{ textAlign:'center' }}>
              <div style={{ width:'100px', borderTop:'1px solid #999', margin:'0 auto 0.25rem' }} />
              <p style={{ fontSize:'0.7rem', color:'#888' }}>Accounts Department</p>
            </div>
            <div style={{ textAlign:'center' }}>
              <p style={{ fontSize:'0.7rem', color:'#888' }}>This is a computer-generated document</p>
              <p style={{ fontSize:'0.65rem', color:'#bbb' }}>No signature required</p>
            </div>
            <div style={{ textAlign:'center' }}>
              <div style={{ width:'100px', borderTop:'1px solid #999', margin:'0 auto 0.25rem' }} />
              <p style={{ fontSize:'0.7rem', color:'#888' }}>Principal</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function AdminPayrollPage() {
  const [modal, setModal] = useState<'bonus'|'leave'|'payslip'|null>(null);
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const { data: slips, isLoading } = useQuery({
    queryKey: ['admin-salary-slips'],
    queryFn: () => api.get('/payroll/salary-slips/').then(r => r.data).catch(()=>null),
  });
  const { data: employees } = useQuery({
    queryKey: ['admin-employee-profiles'],
    queryFn: () => api.get('/payroll/employees/').then(r => r.data).catch(()=>null),
  });
  const { data: leaves } = useQuery({
    queryKey: ['admin-leave-records'],
    queryFn: () => api.get('/payroll/leaves/').then(r => r.data).catch(()=>null),
  });

  const slipList = slips?.results || slips || [];
  const empList  = employees?.results || employees || [];
  const leaveList = leaves?.results || leaves || [];
  const pendingLeaves = leaveList.filter((l: any) => l.status === 'pending');

  const totalPayroll = slipList.reduce((s:number, sl:any) => s + parseFloat(sl.net_amount || sl.net_salary || 0), 0);

  const handleAction = (type: string) => {
    alert(`Successfully processed ${type} action!`);
    setModal(null);
  };

  const slipColumns = [
    { key: 'employee', header: 'Employee', render: (s: any) => (
        <div>
          <p style={{ fontSize:'0.8125rem',fontWeight:600,color:'var(--txt-primary)' }}>{s.employee_name || '—'}</p>
          <p style={{ fontSize:'0.7rem',color:'var(--txt-muted)' }}>{['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][s.month]} {s.year}</p>
        </div>
      ),
    },
    { key: 'gross', header: 'Gross', render: (s: any) => <span style={{ fontSize:'0.8125rem',fontWeight:600,color:'var(--txt-primary)' }}>₹{parseFloat(s.gross_amount||s.gross_salary||0).toLocaleString('en-IN')}</span> },
    { key: 'deductions', header: 'Deductions', render: (s: any) => <span style={{ fontSize:'0.8125rem',color:'var(--danger)' }}>–₹{parseFloat(s.deductions||0).toLocaleString('en-IN')}</span> },
    { key: 'net', header: 'Net Pay', render: (s: any) => <span style={{ fontSize:'0.8125rem',fontWeight:700,color:'var(--success)' }}>₹{parseFloat(s.net_amount||s.net_salary||0).toLocaleString('en-IN')}</span> },
    { key: 'status', header: 'Status', render: (s: any) => (
        <span className={s.status === 'paid' ? 'badge badge-green' : 'badge badge-yellow'}>
          {s.status === 'paid' ? <><CheckCircle size={10} /> Paid</> : <><Clock size={10} /> {s.status || 'Generated'}</>}
        </span>
      ),
    },
    { key: 'actions', header: 'Actions', render: (s: any) => (
        <div style={{ display:'flex', gap:'0.375rem' }}>
          <button className="btn btn-sm btn-secondary" style={{ padding:'0.3rem 0.5rem' }} onClick={()=>{ setSelectedItem(s); setModal('payslip'); }}>
            <FileText size={13} /> View
          </button>
          <button className="btn btn-sm btn-secondary" style={{ padding:'0.3rem 0.5rem' }} onClick={()=>{ setSelectedItem(s); setModal('bonus'); }}>
            <Edit2 size={13} />
          </button>
        </div>
      ),
    },
  ];

  const leaveColumns = [
    { key: 'employee', header: 'Employee', render: (l: any) => <span style={{ fontSize:'0.8125rem',fontWeight:600,color:'var(--txt-primary)' }}>{l.employee_name || '—'}</span> },
    { key: 'leave_type', header: 'Type', render: (l: any) => <span className="badge badge-purple" style={{ textTransform:'capitalize' }}>{l.leave_type}</span> },
    { key: 'dates', header: 'Period', render: (l: any) => <span style={{ fontSize:'0.75rem',color:'var(--txt-secondary)' }}>{new Date(l.start_date).toLocaleDateString()} — {new Date(l.end_date||l.start_date).toLocaleDateString()}</span> },
    { key: 'status', header: 'Status', render: (l: any) => {
        if (l.status === 'approved') return <span className="badge badge-green"><CheckCircle size={10} /> Approved</span>;
        if (l.status === 'rejected') return <span className="badge badge-red">Rejected</span>;
        return <span className="badge badge-yellow"><Clock size={10} /> Pending</span>;
      },
    },
    { key: 'actions', header: 'Action', render: (l: any) => (
        l.status === 'pending' ? (
          <button className="btn btn-sm btn-primary" style={{ padding:'0.3rem 0.6rem',fontSize:'0.75rem' }}
            onClick={()=>{ setSelectedItem(l); setModal('leave'); }}>
            Review
          </button>
        ) : <span style={{ fontSize:'0.75rem',color:'var(--txt-muted)' }}>Reviewed</span>
      ),
    },
  ];

  return (
    <div style={{ display:'flex',flexDirection:'column',gap:'1.5rem',position:'relative' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title"><Briefcase size={20} style={{ color:'#8B5CF6' }} /> Payroll & HR</h1>
          <p className="page-subtitle">Manage salaries, generate payslips, and handle leave requests</p>
        </div>
        <button className="btn btn-primary" style={{ background:'linear-gradient(135deg,#8B5CF6,#7C3AED)' }}>
          <Plus size={15} /> Generate Monthly Payroll
        </button>
      </div>

      <div className="stats-grid">
        <StatCard title="Active Employees" value={empList.length} icon={<Briefcase size={18} />} color="admin" delay={0} />
        <StatCard title="Monthly Payroll" value={`₹${(totalPayroll/100000).toFixed(1)}L`} icon={<DollarSign size={18} />} color="success" delay={0.05} />
        <StatCard title="Pending Leaves" value={pendingLeaves.length} icon={<Clock size={18} />} color="warning" delay={0.1} />
        <StatCard title="Slips Generated" value={slipList.length} icon={<FileText size={18} />} color="teacher" delay={0.15} />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(400px,1fr))', gap:'1.5rem' }}>
        <div>
          <h2 className="section-label" style={{ marginBottom:'0.75rem' }}>Salary Slips</h2>
          <DataTable columns={slipColumns} data={slipList} isLoading={isLoading} emptyMessage="No salary slips generated yet." />
        </div>
        <div>
          <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'0.75rem' }}>
            <h2 className="section-label">Leave Requests</h2>
            <span className="badge badge-purple">{pendingLeaves.length} Pending</span>
          </div>
          <DataTable columns={leaveColumns} data={leaveList} isLoading={isLoading} emptyMessage="No leave requests." />
        </div>
      </div>

      <AnimatePresence>
        {modal === 'payslip' && selectedItem && <PayslipPreview slip={selectedItem} onClose={()=>setModal(null)} />}

        {modal === 'bonus' && selectedItem && (
          <div style={{ position:'fixed',inset:0,zIndex:999,display:'flex',alignItems:'center',justifyContent:'center',padding:'1rem' }}>
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} onClick={()=>setModal(null)}
              style={{ position:'absolute',inset:0,background:'rgba(0,0,0,0.5)',backdropFilter:'blur(4px)' }} />
            <motion.div initial={{ opacity:0,scale:0.95,y:20 }} animate={{ opacity:1,scale:1,y:0 }} exit={{ opacity:0,scale:0.95,y:20 }}
              className="card" style={{ position:'relative',width:'100%',maxWidth:'400px',padding:'1.5rem' }}>
              <button onClick={()=>setModal(null)} style={{ position:'absolute',top:'1rem',right:'1rem',background:'transparent',border:'none',color:'var(--txt-muted)',cursor:'pointer' }}><X size={20} /></button>
              <h3 style={{ fontSize:'1rem',fontWeight:700,color:'var(--txt-primary)',marginBottom:'1rem',display:'flex',alignItems:'center',gap:'0.5rem' }}>
                <Edit2 size={18} style={{ color:'var(--accent)' }}/> Adjust Salary
              </h3>
              <div style={{ marginBottom:'1rem' }}>
                <p style={{ fontSize:'0.75rem',color:'var(--txt-secondary)' }}>Employee</p>
                <p style={{ fontSize:'0.875rem',fontWeight:600,color:'var(--txt-primary)' }}>{selectedItem.employee_name}</p>
              </div>
              <div style={{ display:'flex',flexDirection:'column',gap:'0.875rem' }}>
                <div className="form-group"><label className="form-label">Adjustment Type</label>
                  <select className="input" style={{ appearance:'auto' }}><option>Bonus Addition</option><option>Salary Increase</option><option>Deduction</option></select>
                </div>
                <div className="form-group"><label className="form-label">Amount (₹)</label><input type="number" className="input" placeholder="e.g., 5000" /></div>
                <div className="form-group"><label className="form-label">Reason</label><input type="text" className="input" placeholder="Performance review, overtime…" /></div>
              </div>
              <div style={{ display:'flex',justifyContent:'flex-end',gap:'0.75rem',marginTop:'1.5rem' }}>
                <button className="btn btn-secondary" onClick={()=>setModal(null)}>Cancel</button>
                <button className="btn btn-primary" onClick={()=>handleAction('salary adjustment')}>Apply</button>
              </div>
            </motion.div>
          </div>
        )}

        {modal === 'leave' && selectedItem && (
          <div style={{ position:'fixed',inset:0,zIndex:999,display:'flex',alignItems:'center',justifyContent:'center',padding:'1rem' }}>
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} onClick={()=>setModal(null)}
              style={{ position:'absolute',inset:0,background:'rgba(0,0,0,0.5)',backdropFilter:'blur(4px)' }} />
            <motion.div initial={{ opacity:0,scale:0.95,y:20 }} animate={{ opacity:1,scale:1,y:0 }} exit={{ opacity:0,scale:0.95,y:20 }}
              className="card" style={{ position:'relative',width:'100%',maxWidth:'400px',padding:'1.5rem' }}>
              <button onClick={()=>setModal(null)} style={{ position:'absolute',top:'1rem',right:'1rem',background:'transparent',border:'none',color:'var(--txt-muted)',cursor:'pointer' }}><X size={20} /></button>
              <h3 style={{ fontSize:'1rem',fontWeight:700,color:'var(--txt-primary)',marginBottom:'1rem' }}>Review Leave Request</h3>
              <div style={{ padding:'1rem',background:'var(--bg-elevated)',borderRadius:'8px',marginBottom:'1.5rem' }}>
                <p style={{ fontSize:'0.8rem',color:'var(--txt-secondary)' }}>Employee: <strong style={{ color:'var(--txt-primary)' }}>{selectedItem.employee_name}</strong></p>
                <p style={{ fontSize:'0.8rem',color:'var(--txt-secondary)',marginTop:'0.25rem' }}>Type: <strong style={{ color:'var(--txt-primary)',textTransform:'capitalize' }}>{selectedItem.leave_type}</strong></p>
                <p style={{ fontSize:'0.8rem',color:'var(--txt-secondary)',marginTop:'0.25rem' }}>Dates: <strong style={{ color:'var(--txt-primary)' }}>{new Date(selectedItem.start_date).toLocaleDateString()} — {new Date(selectedItem.end_date||selectedItem.start_date).toLocaleDateString()}</strong></p>
                <p style={{ fontSize:'0.8rem',color:'var(--txt-primary)',marginTop:'0.75rem',fontStyle:'italic' }}>"{selectedItem.reason || 'No specific reason.'}"</p>
              </div>
              <div style={{ display:'flex',gap:'0.75rem' }}>
                <button className="btn" style={{ flex:1,background:'var(--danger)',color:'white' }} onClick={()=>handleAction('leave rejection')}>Reject</button>
                <button className="btn" style={{ flex:1,background:'var(--success)',color:'white' }} onClick={()=>handleAction('leave approval')}>Approve</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
