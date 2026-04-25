import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { CalendarCheck, Users, CheckCircle, XCircle } from 'lucide-react';
import api from '../../lib/api';
import DataTable from '../../components/ui/DataTable';
import StatCard from '../../components/ui/StatCard';

export default function AdminAttendancePage() {
  const { data: sessions, isLoading } = useQuery({
    queryKey: ['attendance-sessions-admin'],
    queryFn: () => api.get('/attendance/sessions/').then(r => r.data),
  });

  const sessionList = sessions?.results || sessions || [];
  const closed = sessionList.filter((s: any) => s.status === 'closed');
  const open   = sessionList.filter((s: any) => s.status === 'open');

  const columns = [
    {
      key: 'date', header: 'Date',
      render: (s: any) => (
        <span className="text-sm font-medium text-white">
          {new Date(s.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
        </span>
      ),
    },
    {
      key: 'class_subject', header: 'Subject / Class',
      render: (s: any) => (
        <div>
          <p className="text-sm font-semibold text-white">{s.class_subject_name || 'N/A'}</p>
          <p className="text-xs text-white/35">{s.section_name || ''}</p>
        </div>
      ),
    },
    {
      key: 'marked_by', header: 'Teacher',
      render: (s: any) => <span className="text-sm text-white/60">{s.marked_by_name || '—'}</span>,
    },
    {
      key: 'status', header: 'Status',
      render: (s: any) => (
        <span className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold w-fit ${s.status === 'closed' ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning'}`}>
          {s.status === 'closed' ? <CheckCircle size={11} /> : <XCircle size={11} />}
          {s.status === 'closed' ? 'Completed' : 'Open'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl font-black text-white">Attendance Overview</h1>
        <p className="text-white/40 text-sm mt-1">All attendance sessions across the institution.</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Sessions" value={sessionList.length} icon={<CalendarCheck size={20} />} color="admin" delay={0} />
        <StatCard title="Completed"      value={closed.length}      icon={<CheckCircle size={20} />} color="success" delay={0.1} />
        <StatCard title="Open"           value={open.length}        icon={<Users size={20} />}       color="warning" delay={0.2} />
      </div>

      <DataTable columns={columns} data={sessionList} isLoading={isLoading} emptyMessage="No sessions recorded yet" />
    </div>
  );
}
