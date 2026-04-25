import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ClipboardList, BookOpen, CheckCircle } from 'lucide-react';
import api from '../../lib/api';
import DataTable from '../../components/ui/DataTable';
import StatCard from '../../components/ui/StatCard';

export default function AdminExamsPage() {
  const { data: exams, isLoading } = useQuery({
    queryKey: ['exams-admin'],
    queryFn: () => api.get('/exams/exams/').then(r => r.data),
  });
  const { data: examTypes } = useQuery({
    queryKey: ['exam-types'],
    queryFn: () => api.get('/exams/types/').then(r => r.data),
  });

  const examList = exams?.results || exams || [];
  const typeList = examTypes?.results || examTypes || [];
  const published = examList.filter((e: any) => e.is_published);

  const columns = [
    {
      key: 'title', header: 'Exam',
      render: (e: any) => (
        <div>
          <p className="text-sm font-bold text-white">{e.title}</p>
          <p className="text-xs text-white/35">{e.exam_type_name || '—'}</p>
        </div>
      ),
    },
    {
      key: 'academic_year', header: 'Year',
      render: (e: any) => <span className="text-sm text-white/60">{e.academic_year_name || '—'}</span>,
    },
    {
      key: 'start_date', header: 'Date',
      render: (e: any) => (
        <span className="text-sm text-white">{e.start_date ? new Date(e.start_date).toLocaleDateString() : '—'}</span>
      ),
    },
    {
      key: 'is_published', header: 'Status',
      render: (e: any) => (
        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${e.is_published ? 'bg-success/15 text-success' : 'bg-white/10 text-white/40'}`}>
          {e.is_published ? 'Published' : 'Draft'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl font-black text-white">Examination Management</h1>
        <p className="text-white/40 text-sm mt-1">Manage exams, schedules, and grading.</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Exams"  value={examList.length} icon={<ClipboardList size={20} />} color="admin"   delay={0} />
        <StatCard title="Published"    value={published.length} icon={<CheckCircle size={20} />}  color="success" delay={0.1} />
        <StatCard title="Exam Types"   value={typeList.length}  icon={<BookOpen size={20} />}      color="teacher" delay={0.2} />
      </div>

      <DataTable columns={columns} data={examList} isLoading={isLoading} emptyMessage="No exams created yet" />
    </div>
  );
}
