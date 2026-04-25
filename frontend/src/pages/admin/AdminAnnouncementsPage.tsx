import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Bell, Calendar, Pin } from 'lucide-react';
import api from '../../lib/api';
import StatCard from '../../components/ui/StatCard';

function AnnouncementCard({ a, idx }: { a: any; idx: number }) {
  const audienceColors: Record<string, string> = {
    all:     'bg-admin-500/15 text-admin-400',
    teacher: 'bg-teacher-500/15 text-teacher-400',
    student: 'bg-student-500/15 text-student-400',
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + idx * 0.05 }}
      className="glass-card-light p-5 hover:border-white/15 transition-colors"
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1.5">
            {a.is_pinned && <Pin size={12} className="text-warning" />}
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold capitalize ${audienceColors[a.audience] || 'bg-white/10 text-white/50'}`}>
              {a.audience}
            </span>
          </div>
          <h3 className="text-sm font-bold text-white">{a.title}</h3>
        </div>
        <span className="text-xs text-white/25 whitespace-nowrap">
          {new Date(a.created_at).toLocaleDateString()}
        </span>
      </div>
      <p className="text-sm text-white/50 leading-relaxed">{a.content}</p>
      <p className="text-xs text-white/25 mt-3">By: {a.author_name || 'Admin'}</p>
    </motion.div>
  );
}

function EventCard({ e, idx }: { e: any; idx: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + idx * 0.05 }}
      className="glass-card-light p-5 hover:border-white/15 transition-colors"
    >
      <div className="flex items-start justify-between gap-4 mb-2">
        <h3 className="text-sm font-bold text-white">{e.title}</h3>
        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${e.is_public ? 'bg-success/15 text-success' : 'bg-white/10 text-white/40'}`}>
          {e.is_public ? 'Public' : 'Internal'}
        </span>
      </div>
      <p className="text-xs text-white/40 mb-2">{e.description || 'No description'}</p>
      <div className="flex items-center gap-1.5 text-xs text-white/30 mt-3">
        <Calendar size={12} />
        {new Date(e.start_datetime).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
        {e.venue && <> · <span>{e.venue}</span></>}
      </div>
    </motion.div>
  );
}

export default function AdminAnnouncementsPage() {
  const { data: announcements, isLoading: aLoading } = useQuery({
    queryKey: ['announcements'],
    queryFn: () => api.get('/communication/announcements/').then(r => r.data),
  });
  const { data: events, isLoading: eLoading } = useQuery({
    queryKey: ['events'],
    queryFn: () => api.get('/communication/events/').then(r => r.data),
  });

  const aList = announcements?.results || announcements || [];
  const eList = events?.results || events || [];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl font-black text-white">Announcements & Events</h1>
        <p className="text-white/40 text-sm mt-1">Broadcast communications and manage school events.</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard title="Announcements" value={aList.length} icon={<Bell size={20} />}     color="admin"   delay={0} />
        <StatCard title="Events"        value={eList.length} icon={<Calendar size={20} />} color="teacher" delay={0.1} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <div>
          <h2 className="text-sm font-bold text-white/60 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Bell size={13} /> Announcements
          </h2>
          {aLoading ? (
            <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="skeleton h-28 w-full" />)}</div>
          ) : aList.length === 0 ? (
            <div className="glass-card-light p-10 text-center text-white/30 text-sm">No announcements yet</div>
          ) : (
            <div className="space-y-3">
              {aList.map((a: any, i: number) => <AnnouncementCard key={a.id || i} a={a} idx={i} />)}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-sm font-bold text-white/60 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Calendar size={13} /> Events
          </h2>
          {eLoading ? (
            <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="skeleton h-24 w-full" />)}</div>
          ) : eList.length === 0 ? (
            <div className="glass-card-light p-10 text-center text-white/30 text-sm">No events scheduled</div>
          ) : (
            <div className="space-y-3">
              {eList.map((e: any, i: number) => <EventCard key={e.id || i} e={e} idx={i} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
