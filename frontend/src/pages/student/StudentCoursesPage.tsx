import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { BookOpen, CheckCircle, Clock } from 'lucide-react';
import api from '../../lib/api';
import DataTable from '../../components/ui/DataTable';
import StatCard from '../../components/ui/StatCard';

export default function StudentCoursesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['student-enrollments'],
    queryFn: () => api.get('/academics/enrollments/').then(r => r.data),
  });

  const list = data?.results || data || [];

  const columns = [
    {
      key: 'class_group', header: 'Class',
      render: (e: any) => (
        <div>
          <p className="text-sm font-bold text-white">{e.class_group_name || '—'}</p>
          <p className="text-xs text-white/35">{e.section_name || ''}</p>
        </div>
      ),
    },
    {
      key: 'academic_year', header: 'Academic Year',
      render: (e: any) => <span className="text-sm text-white/60">{e.academic_year_name || '—'}</span>,
    },
    {
      key: 'is_active', header: 'Status',
      render: (e: any) => (
        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${e.is_active ? 'bg-success/15 text-success' : 'bg-white/10 text-white/40'}`}>
          {e.is_active ? 'Active' : 'Inactive'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl font-black text-white">My Courses</h1>
        <p className="text-white/40 text-sm mt-1">Your current enrollment and class details.</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Enrolled In"  value={list.length}                              icon={<BookOpen size={20} />}     color="student" delay={0} />
        <StatCard title="Active"       value={list.filter((e: any) => e.is_active).length} icon={<CheckCircle size={20} />} color="success" delay={0.1} />
        <StatCard title="Completed"    value={list.filter((e: any) => !e.is_active).length} icon={<Clock size={20} />}       color="teacher" delay={0.2} />
      </div>

      <DataTable columns={columns} data={list} isLoading={isLoading} emptyMessage="You are not enrolled in any class" />
    </div>
  );
}
