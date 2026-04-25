import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { DollarSign, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import api from '../../lib/api';
import DataTable from '../../components/ui/DataTable';
import StatCard from '../../components/ui/StatCard';

export default function AdminFinancePage() {
  const { data: summary } = useQuery({
    queryKey: ['finance-summary'],
    queryFn: () => api.get('/finance/student-fees/summary/').then(r => r.data),
  });
  const { data: fees, isLoading } = useQuery({
    queryKey: ['all-fees'],
    queryFn: () => api.get('/finance/student-fees/').then(r => r.data),
  });

  const feeList = fees?.results || fees || [];
  const collected = summary?.total_collected || 0;
  const outstanding = summary?.outstanding || 0;

  const chartData = [
    { name: 'Collected', amount: collected },
    { name: 'Outstanding', amount: outstanding },
  ];

  const columns = [
    {
      key: 'student', header: 'Student',
      render: (f: any) => (
        <div>
          <p className="text-sm font-semibold text-white">{f.student_name || '—'}</p>
          <p className="text-xs text-white/35">{f.student_email || ''}</p>
        </div>
      ),
    },
    {
      key: 'fee_structure', header: 'Fee Type',
      render: (f: any) => <span className="text-sm text-white/60">{f.fee_structure_name || 'Standard'}</span>,
    },
    {
      key: 'net_amount', header: 'Amount',
      render: (f: any) => <span className="text-sm font-bold text-white">₹{parseFloat(f.net_amount || 0).toLocaleString()}</span>,
    },
    {
      key: 'paid_amount', header: 'Paid',
      render: (f: any) => <span className="text-sm font-semibold text-success">₹{parseFloat(f.paid_amount || 0).toLocaleString()}</span>,
    },
    {
      key: 'status', header: 'Status',
      render: (f: any) => {
        const map: Record<string, string> = {
          paid:    'bg-success/15 text-success',
          partial: 'bg-warning/15 text-warning',
          unpaid:  'bg-danger/15 text-danger',
        };
        return (
          <span className={`text-xs px-2.5 py-1 rounded-full font-semibold capitalize ${map[f.status] || ''}`}>
            {f.status}
          </span>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl font-black text-white">Finance & Fees</h1>
        <p className="text-white/40 text-sm mt-1">Track collections, outstanding dues, and payment records.</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Collected"   value={`₹${(collected / 1000).toFixed(0)}K`}   icon={<CheckCircle size={20} />}   color="success" delay={0} />
        <StatCard title="Outstanding" value={`₹${(outstanding / 1000).toFixed(0)}K`} icon={<AlertTriangle size={20} />} color="danger"  delay={0.1} />
        <StatCard title="Total Fees"  value={`₹${((collected + outstanding) / 1000).toFixed(0)}K`} icon={<DollarSign size={20} />} color="admin" delay={0.2} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass-card p-5">
          <h3 className="text-sm font-bold text-white/60 uppercase tracking-widest mb-4 flex items-center gap-2">
            <TrendingUp size={15} /> Collection Summary
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip
                contentStyle={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#fff', fontSize: 12 }}
                formatter={(v: any) => [`₹${Number(v).toLocaleString('en-IN')}`, '']}
              />
              <Bar dataKey="amount" radius={[8, 8, 0, 0]} fill="#22C55E" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <div className="lg:col-span-2">
          <h2 className="text-sm font-bold text-white/60 uppercase tracking-widest mb-3">Fee Records</h2>
          <DataTable columns={columns} data={feeList} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}
