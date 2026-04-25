import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, BookOpen, CalendarCheck, FileText,
  DollarSign, Briefcase, Bell, LogOut, Menu, X,
  GraduationCap, ClipboardList, ChevronRight, ChevronLeft,
  Sun, Moon, Clock, Award,
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useThemeStore } from '../../stores/themeStore';

const NAV: Record<string, { label: string; path: string; icon: React.ReactNode }[]> = {
  admin: [
    { label: 'Dashboard',      path: '/admin',               icon: <LayoutDashboard size={17} /> },
    { label: 'Users',          path: '/admin/users',         icon: <Users size={17} /> },
    { label: 'Academics',      path: '/admin/academics',     icon: <BookOpen size={17} /> },
    { label: 'Timetable',      path: '/admin/timetable',     icon: <Clock size={17} /> },
    { label: 'Attendance',     path: '/admin/attendance',    icon: <CalendarCheck size={17} /> },
    { label: 'Exams',          path: '/admin/exams',         icon: <ClipboardList size={17} /> },
    { label: 'Assignments',    path: '/admin/assignments',   icon: <FileText size={17} /> },
    { label: 'Finance',        path: '/admin/finance',       icon: <DollarSign size={17} /> },
    { label: 'Payroll',        path: '/admin/payroll',       icon: <Briefcase size={17} /> },
    { label: 'Announcements',  path: '/admin/announcements', icon: <Bell size={17} /> },
    { label: 'Certificates',   path: '/admin/certificates',  icon: <Award size={17} /> },
  ],
  teacher: [
    { label: 'Dashboard',      path: '/teacher',             icon: <LayoutDashboard size={17} /> },
    { label: 'My Classes',     path: '/teacher/classes',     icon: <BookOpen size={17} /> },
    { label: 'Timetable',      path: '/teacher/timetable',   icon: <Clock size={17} /> },
    { label: 'Attendance',     path: '/teacher/attendance',  icon: <CalendarCheck size={17} /> },
    { label: 'Assignments',    path: '/teacher/assignments', icon: <FileText size={17} /> },
    { label: 'Exams & Grades', path: '/teacher/exams',       icon: <ClipboardList size={17} /> },
  ],
  student: [
    { label: 'Dashboard',      path: '/student',             icon: <LayoutDashboard size={17} /> },
    { label: 'My Courses',     path: '/student/courses',     icon: <BookOpen size={17} /> },
    { label: 'Timetable',      path: '/student/timetable',   icon: <Clock size={17} /> },
    { label: 'Attendance',     path: '/student/attendance',  icon: <CalendarCheck size={17} /> },
    { label: 'Assignments',    path: '/student/assignments', icon: <FileText size={17} /> },
    { label: 'Exams',          path: '/student/exams',       icon: <ClipboardList size={17} /> },
    { label: 'Fees',           path: '/student/fees',        icon: <DollarSign size={17} /> },
    { label: 'Feedback',       path: '/student/feedback',    icon: <Bell size={17} /> },
  ],
};

// Role accent — used for active state highlights
const ROLE_ACCENT: Record<string, { active: string; dot: string; portal: string; grad: string }> = {
  admin:   { active: 'rgba(99,102,241,0.15)',  dot: '#818CF8', portal: 'Admin Portal',   grad: 'linear-gradient(135deg,#4F46E5,#7C3AED)' },
  teacher: { active: 'rgba(16,185,129,0.15)',  dot: '#34D399', portal: 'Teacher Portal', grad: 'linear-gradient(135deg,#059669,#0891B2)' },
  student: { active: 'rgba(14,165,233,0.15)',  dot: '#38BDF8', portal: 'Student Portal', grad: 'linear-gradient(135deg,#0284C7,#7C3AED)' },
};

export default function DashboardLayout() {
  const [collapsed, setCollapsed]   = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout }            = useAuthStore();
  const { theme, toggleTheme }      = useThemeStore();
  const location                    = useLocation();
  const navigate                    = useNavigate();

  const role = (user?.role ?? 'admin') as string;
  const items  = NAV[role] ?? [];
  const accent = ROLE_ACCENT[role];

  const handleLogout = () => { logout(); navigate('/login'); };
  const isActive = (path: string) =>
    path === `/${role}` ? location.pathname === path : location.pathname.startsWith(path);

  const currentPage = items.find(i => isActive(i.path))?.label ?? 'Dashboard';
  const sidebarW = collapsed ? 68 : 236;

  const initials = `${user?.first_name?.[0] ?? ''}${user?.last_name?.[0] ?? ''}`.toUpperCase();

  const SidebarInner = ({ mobile = false }: { mobile?: boolean }) => (
    <div className="flex flex-col h-full">
      {/* Logo row */}
      <div className="flex items-center gap-3 px-4 py-4" style={{ borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
        <div className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center"
          style={{ background: accent.grad }}>
          <GraduationCap size={17} className="text-white" />
        </div>

        {(!collapsed || mobile) && (
          <div className="flex-1 min-w-0">
            <p className="text-[14px] font-black text-white leading-none">EduCore</p>
            <p className="text-[10px] font-semibold uppercase tracking-widest mt-0.5" style={{ color: accent.dot, opacity: 0.8 }}>{accent.portal}</p>
          </div>
        )}

        {!mobile && (
          <button onClick={() => setCollapsed(!collapsed)}
            className="ml-auto p-1.5 rounded-md transition-colors hover:bg-white/10"
            style={{ color:'rgba(255,255,255,0.3)', border:'none', background:'transparent', cursor:'pointer' }}>
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {(!collapsed || mobile) && (
          <p className="text-[9px] font-bold uppercase tracking-widest px-2 mb-1.5" style={{ color:'rgba(255,255,255,0.2)' }}>NAVIGATION</p>
        )}
        {items.map(item => {
          const active = isActive(item.path);
          return (
            <Link key={item.path} to={item.path} onClick={() => setMobileOpen(false)}
              title={collapsed && !mobile ? item.label : undefined}
              style={{
                display:'flex', alignItems:'center', gap:'0.625rem',
                padding: collapsed && !mobile ? '0.6rem' : '0.5rem 0.625rem',
                justifyContent: collapsed && !mobile ? 'center' : 'flex-start',
                borderRadius:'0.625rem',
                background: active ? accent.active : 'transparent',
                color: active ? 'white' : 'rgba(255,255,255,0.45)',
                borderLeft: active ? `3px solid ${accent.dot}` : '3px solid transparent',
                textDecoration:'none', fontSize:'0.8125rem', fontWeight: active ? 600 : 500,
                transition:'all 0.15s',
              }}
              onMouseEnter={e => { if (!active) (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.8)'; (e.currentTarget as HTMLAnchorElement).style.background = active ? accent.active : 'rgba(255,255,255,0.06)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = active ? 'white' : 'rgba(255,255,255,0.45)'; (e.currentTarget as HTMLAnchorElement).style.background = active ? accent.active : 'transparent'; }}
            >
              <span className="shrink-0">{item.icon}</span>
              {(!collapsed || mobile) && <span className="truncate flex-1">{item.label}</span>}
              {active && (!collapsed || mobile) && <ChevronRight size={12} style={{ opacity:0.6 }} />}
            </Link>
          );
        })}
      </nav>

      {/* Theme + User */}
      <div className="p-2" style={{ borderTop:'1px solid rgba(255,255,255,0.06)' }}>
        {/* Theme toggle */}
        <button onClick={toggleTheme}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg mb-1 transition-colors hover:bg-white/8"
          style={{ color:'rgba(255,255,255,0.4)', border:'none', background:'transparent', cursor:'pointer', fontSize:'0.8rem', fontFamily:'inherit', fontWeight:500 }}>
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          {(!collapsed) && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>

        {/* User card */}
        <div className="flex items-center gap-2.5 px-2.5 py-2.5 rounded-lg transition-colors hover:bg-white/5 cursor-default"
          style={{ border:'1px solid rgba(255,255,255,0.06)', background:'rgba(255,255,255,0.03)' }}>
          <div className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-white text-xs font-bold"
            style={{ background: accent.grad }}>
            {initials || '?'}
          </div>
          {(!collapsed) && (
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-semibold text-white truncate">{user?.full_name}</p>
              <p className="text-[10px] truncate" style={{ color:'rgba(255,255,255,0.3)' }}>{user?.email}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex" style={{ background:'var(--bg-base)' }}>
      {/* Desktop sidebar */}
      <motion.aside animate={{ width: sidebarW }} transition={{ duration:0.22, ease:'easeInOut' }}
        className="hidden lg:flex flex-col fixed h-screen z-30 overflow-hidden shrink-0"
        style={{ background:'var(--sidebar-bg)', borderRight:'1px solid rgba(255,255,255,0.05)' }}>
        <SidebarInner />
      </motion.aside>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
              className="fixed inset-0 z-40 lg:hidden" onClick={() => setMobileOpen(false)}
              style={{ background:'rgba(0,0,0,0.6)', backdropFilter:'blur(4px)' }} />
            <motion.aside initial={{ x:-256 }} animate={{ x:0 }} exit={{ x:-256 }}
              transition={{ type:'spring', stiffness:300, damping:30 }}
              className="fixed left-0 top-0 w-60 h-screen z-50 flex flex-col overflow-hidden lg:hidden"
              style={{ background:'var(--sidebar-bg)', borderRight:'1px solid rgba(255,255,255,0.05)' }}>
              <SidebarInner mobile />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main area */}
      <motion.div className="flex-1 flex flex-col"
        animate={{ marginLeft: typeof window !== 'undefined' && window.innerWidth >= 1024 ? sidebarW : 0 }}
        transition={{ duration:0.22, ease:'easeInOut' }}>

        {/* Topbar */}
        <header className="sticky top-0 z-20 h-13 flex items-center justify-between px-4 lg:px-6"
          style={{ height:'52px', background:'var(--topbar-bg)', backdropFilter:'blur(20px)', borderBottom:'1px solid var(--border)' }}>

          <div className="flex items-center gap-2.5">
            <button onClick={() => window.innerWidth >= 1024 ? setCollapsed(!collapsed) : setMobileOpen(!mobileOpen)}
              className="p-2 rounded-lg transition-colors"
              style={{ color:'var(--txt-muted)', background:'transparent', border:'none', cursor:'pointer' }}
              onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background='var(--bg-hover)'}
              onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background='transparent'}>
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <div className="flex items-center gap-1.5 text-sm hidden sm:flex">
              <span style={{ color:'var(--txt-muted)' }}>/</span>
              <span style={{ color:'var(--txt-secondary)', fontWeight:600 }}>{currentPage}</span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {/* Theme toggle - topbar version for desktop */}
            <button onClick={toggleTheme}
              className="p-2 rounded-lg transition-colors hidden lg:flex items-center justify-center"
              style={{ color:'var(--txt-muted)', background:'transparent', border:'none', cursor:'pointer' }}
              title={theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
              onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background='var(--bg-hover)'}
              onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background='transparent'}>
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button className="p-2 rounded-lg transition-colors relative"
              style={{ color:'var(--txt-muted)', background:'transparent', border:'none', cursor:'pointer' }}
              onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background='var(--bg-hover)'}
              onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background='transparent'}>
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
            </button>

            <div className="w-px h-4 mx-1" style={{ background:'var(--border)' }} />

            <button onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all"
              style={{ color:'var(--txt-secondary)', background:'transparent', border:'1px solid transparent', cursor:'pointer', fontFamily:'inherit' }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color='#EF4444'; (e.currentTarget as HTMLButtonElement).style.background='rgba(239,68,68,0.08)'; (e.currentTarget as HTMLButtonElement).style.borderColor='rgba(239,68,68,0.2)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color='var(--txt-secondary)'; (e.currentTarget as HTMLButtonElement).style.background='transparent'; (e.currentTarget as HTMLButtonElement).style.borderColor='transparent'; }}>
              <LogOut size={15} />
              <span className="hidden sm:inline">Log Out</span>
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <Outlet />
        </main>
      </motion.div>
    </div>
  );
}
