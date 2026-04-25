import { useQuery } from '@tanstack/react-query';
import { DollarSign, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import DataTable from '../../components/ui/DataTable';
import StatCard from '../../components/ui/StatCard';
import api from '../../lib/api';

export default function StudentFeesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['student-my-fees'],
    queryFn: () => api.get('/finance/student-fees/').then(r=>r.data)
  });

  const list = data?.results || data || [];

  const totalNav = list.reduce((acc:number, fee:any)=>acc+parseFloat(fee.net_amount||0), 0);
  const paidNav = list.reduce((acc:number, fee:any)=>acc+parseFloat(fee.paid_amount||0), 0);
  const dues = totalNav - paidNav;

  const cols = [
    { key:'fee', header:'Fee Details', render:(f:any)=>(
      <div>
        <p style={{ fontSize:'0.8125rem',fontWeight:600,color:'var(--txt-primary)' }}>{f.fee_structure_name}</p>
        <p style={{ fontSize:'0.75rem',color:'var(--txt-muted)' }}>Due: {new Date(f.due_date).toLocaleDateString()}</p>
      </div>
    )},
    { key:'amount', header:'Total Amount', render:(f:any)=><span style={{ fontSize:'0.8125rem',fontWeight:700,color:'var(--txt-primary)' }}>₹{f.net_amount}</span> },
    { key:'paid_amount', header:'Paid', render:(f:any)=><span style={{ fontSize:'0.8125rem',fontWeight:600,color:'var(--success)' }}>₹{f.paid_amount}</span> },
    { key:'balance', header:'Balance', render:(f:any)=><span style={{ fontSize:'0.8125rem',fontWeight:700,color:f.balance>0?'var(--danger)':'var(--txt-muted)' }}>₹{f.balance||0}</span> },
    { key:'status', header:'Status', render:(f:any)=>{
      if (f.status === 'paid') return <span className="badge badge-green"><CheckCircle size={10} /> Paid</span>;
      if (f.status === 'partial') return <span className="badge badge-yellow"><Clock size={10} /> Partial</span>;
      if (f.status === 'overdue') return <span className="badge badge-red"><AlertCircle size={10} /> Overdue</span>;
      return <span className="badge badge-sky">Pending</span>;
    }},
    { key:'action', header:'Action', render:(f:any)=>(
      f.status !== 'paid' ? (
        <button className="btn btn-sm btn-primary" style={{ padding:'0.3rem 0.6rem',fontSize:'0.75rem' }}>Pay Now</button>
      ) : (
        <button className="btn btn-sm btn-secondary" style={{ padding:'0.3rem 0.6rem',fontSize:'0.75rem' }}>Receipt</button>
      )
    )},
  ];

  return (
    <div style={{ display:'flex',flexDirection:'column',gap:'1.5rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display:'flex',alignItems:'center',gap:'0.5rem' }}>
            <DollarSign size={20} style={{ color:'#38BDF8' }} /> Account & Fees
          </h1>
          <p className="page-subtitle">Track your fee payments, dues, and download receipts</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard title="Total Payable" value={`₹${totalNav.toLocaleString()}`} icon={<DollarSign size={18}/>} color="student" delay={0} />
        <StatCard title="Total Paid" value={`₹${paidNav.toLocaleString()}`} icon={<CheckCircle size={18}/>} color="success" delay={0.05} />
        <StatCard title="Total Outstanding" value={`₹${dues.toLocaleString()}`} icon={<AlertCircle size={18}/>} color="danger" delay={0.1} />
      </div>

      <DataTable 
        columns={cols} 
        data={list} 
        isLoading={isLoading} 
        emptyMessage="No fee structures mapped to your profile." 
      />
    </div>
  );
}
