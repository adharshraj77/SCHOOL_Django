import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, GraduationCap, Wallet, AlertCircle } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { useAuthStore } from '../stores/authStore';

const DEMO_ROLES = [
  { role: 'admin',   email: 'admin@educore.dev',    pass: 'educore123', label: 'Admin',   dot: '#3B82F6' },
  { role: 'teacher', email: 'teacher1@educore.dev', pass: 'educore123', label: 'Teacher', dot: '#10B981' },
  { role: 'student', email: 'student1@educore.dev', pass: 'educore123', label: 'Student', dot: '#6366F1' },
];

export default function LoginPage() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [remember, setRemember] = useState(false);
  const { login }               = useAuthStore();
  const navigate                = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      const role = useAuthStore.getState().user?.role || 'admin';
      navigate(`/${role}`, { replace: true });
    } catch {
      setError('Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (d: typeof DEMO_ROLES[0]) => {
    setEmail(d.email);
    setPassword(d.pass);
    setError('');
    toast.success(`${d.label} credentials loaded`, {
      position: 'bottom-center',
      style: { background:'#1E293B', color:'#F8FAFC', border:'1px solid #334155', fontSize:'0.8125rem' },
    });
  };

  /* ─── shared input style ─── */
  const inputStyle: React.CSSProperties = {
    display: 'block',
    width: '100%',
    boxSizing: 'border-box',
    padding: '14px 14px 14px 44px',
    background: '#0F172A',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '10px',
    color: '#F1F5F9',
    fontSize: '0.95rem',
    fontFamily: 'inherit',
    outline: 'none',
    transition: 'border-color 0.2s',
  };

  const iconWrap: React.CSSProperties = {
    position: 'absolute',
    left: '14px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#475569',
    pointerEvents: 'none',
    display: 'flex',
  };

  return (
    <div style={{
      display: 'flex',
      width: '100%',
      minHeight: '100vh',
      backgroundColor: '#0B1120',
      color: '#F8FAFC',
      fontFamily: "'Outfit', sans-serif",
    }}>
      <Toaster />

      {/* ═══════ LEFT PANEL ═══════ */}
      <div style={{
        display: 'none',
        width: '50%',
        position: 'relative',
        overflow: 'hidden',
        borderRight: '1px solid rgba(255,255,255,0.05)',
      }} className="login-left-panel">
        {/* Campus bg */}
        <div style={{
          position:'absolute', inset:0,
          backgroundImage: "url('/campus.png')",
          backgroundSize: 'cover', backgroundPosition: 'center',
          opacity: 0.15, mixBlendMode: 'luminosity',
        }} />
        {/* Gradient right */}
        <div style={{
          position:'absolute', inset:0,
          background: 'linear-gradient(to right, #0B1120 0%, rgba(11,17,32,0.3) 100%)',
        }} />
        {/* Gradient bottom */}
        <div style={{
          position:'absolute', inset:0,
          background: 'linear-gradient(to bottom, transparent 40%, #0B1120 100%)',
        }} />

        {/* Content — pushed to bottom */}
        <div style={{
          position: 'relative', zIndex: 10,
          display: 'flex', flexDirection: 'column',
          justifyContent: 'flex-end',
          height: '100%',
          padding: '60px 64px',
        }}>
          {/* Hero */}
          <motion.div initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.6 }}
            style={{ marginBottom: '56px' }}>
            <h1 style={{
              fontSize: '3.25rem',
              fontWeight: 700,
              lineHeight: 1.1,
              color: '#fff',
              letterSpacing: '-0.02em',
              marginBottom: '24px',
            }}>
              Manage your<br />entire campus in<br />one place.
            </h1>
            <p style={{
              fontSize: '1.05rem',
              lineHeight: 1.7,
              color: 'rgba(255,255,255,0.55)',
              maxWidth: '420px',
            }}>
              Experience the complete digital ecosystem designed for institutional excellence, operational precision, and elevated learning.
            </p>
          </motion.div>

          {/* Feature cards row */}
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.6, delay:0.15 }}
            style={{ display:'flex', gap:'20px' }}>
            {/* Card 1 */}
            <div style={{
              flex: 1,
              padding: '24px',
              borderRadius: '14px',
              background: 'rgba(255,255,255,0.025)',
              border: '1px solid rgba(255,255,255,0.06)',
            }}>
              <div style={{
                width:'40px', height:'40px', borderRadius:'10px',
                display:'flex', alignItems:'center', justifyContent:'center',
                background:'rgba(45,212,191,0.1)',
                marginBottom:'16px',
              }}>
                <GraduationCap size={20} color="#2DD4BF" />
              </div>
              <h3 style={{ fontSize:'0.7rem', fontWeight:800, textTransform:'uppercase', letterSpacing:'0.12em', color:'#fff', marginBottom:'8px' }}>
                Academic<br/>Management
              </h3>
              <p style={{ fontSize:'0.8rem', lineHeight:1.6, color:'rgba(255,255,255,0.5)' }}>
                Curriculum scheduling, grades, and student progress tracking.
              </p>
            </div>
            {/* Card 2 */}
            <div style={{
              flex: 1,
              padding: '24px',
              borderRadius: '14px',
              background: 'rgba(255,255,255,0.025)',
              border: '1px solid rgba(255,255,255,0.06)',
            }}>
              <div style={{
                width:'40px', height:'40px', borderRadius:'10px',
                display:'flex', alignItems:'center', justifyContent:'center',
                background:'rgba(99,102,241,0.1)',
                marginBottom:'16px',
              }}>
                <Wallet size={20} color="#818CF8" />
              </div>
              <h3 style={{ fontSize:'0.7rem', fontWeight:800, textTransform:'uppercase', letterSpacing:'0.12em', color:'#fff', marginBottom:'8px' }}>
                Finance & Payroll
              </h3>
              <p style={{ fontSize:'0.8rem', lineHeight:1.6, color:'rgba(255,255,255,0.5)' }}>
                Automated billing, employee compensation, and budget control.
              </p>
            </div>
          </motion.div>
        </div>
      </div>


      {/* ═══════ RIGHT PANEL ═══════ */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 32px',
        background: '#10172A',
        position: 'relative',
        minHeight: '100vh',
      }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>

          {/* Heading */}
          <div style={{ marginBottom: '40px' }}>
            <h2 style={{ fontSize:'2.125rem', fontWeight:700, color:'#fff', letterSpacing:'-0.01em', marginBottom:'8px', display:'flex', alignItems:'center', gap:'10px' }}>
              Welcome back <span style={{ fontSize:'1.75rem' }}>👋</span>
            </h2>
            <p style={{ fontSize:'0.95rem', color:'rgba(255,255,255,0.55)' }}>
              Sign in to access your institutional portal.
            </p>
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
                style={{
                  display:'flex', alignItems:'center', gap:'10px',
                  padding:'12px 16px', borderRadius:'10px', marginBottom:'24px',
                  background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)',
                  color:'#FCA5A5', fontSize:'0.85rem',
                }}>
                <AlertCircle size={16} /> {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            {/* Email */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display:'block', fontSize:'0.65rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.15em', color:'rgba(255,255,255,0.65)', marginBottom:'10px' }}>
                Email Address
              </label>
              <div style={{ position:'relative' }}>
                <div style={iconWrap}><Mail size={18} /></div>
                <input
                  required type="email" value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="admin@university.edu"
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#6366F1'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.12)'}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'10px' }}>
                <label style={{ fontSize:'0.65rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.15em', color:'rgba(255,255,255,0.65)' }}>
                  Password
                </label>
                <a href="#" style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.5)', textDecoration:'none' }}>
                  Forgot password?
                </a>
              </div>
              <div style={{ position:'relative' }}>
                <div style={iconWrap}><Lock size={18} /></div>
                <input
                  required type="password" value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{ ...inputStyle, letterSpacing: password ? '0.25em' : 'normal' }}
                  onFocus={e => e.target.style.borderColor = '#6366F1'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.12)'}
                />
              </div>
            </div>

            {/* Remember */}
            <div style={{ display:'flex', alignItems:'center', marginBottom:'28px' }}>
              <input type="checkbox" id="remember-me" checked={remember} onChange={e => setRemember(e.target.checked)}
                style={{ width:'16px', height:'16px', accentColor:'#6366F1', cursor:'pointer' }} />
              <label htmlFor="remember-me" style={{ marginLeft:'10px', fontSize:'0.85rem', color:'rgba(255,255,255,0.65)', cursor:'pointer' }}>
                Remember me for 30 days
              </label>
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading} style={{
              display: 'flex',
              width: '100%',
              height: '52px',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              borderRadius: '10px',
              border: 'none',
              background: '#6366F1',
              color: '#fff',
              fontSize: '1rem',
              fontWeight: 600,
              fontFamily: 'inherit',
              cursor: loading ? 'wait' : 'pointer',
              transition: 'opacity 0.2s',
              opacity: loading ? 0.7 : 1,
            }}
              onMouseEnter={e => { if(!loading) (e.target as HTMLElement).style.opacity = '0.85'; }}
              onMouseLeave={e => { (e.target as HTMLElement).style.opacity = loading ? '0.7' : '1'; }}
            >
              {loading
                ? <span style={{ width:'20px', height:'20px', border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'#fff', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
                : 'Sign In to EduCore'}
            </button>
          </form>

          {/* ── Demo section ── */}
          <div style={{ marginTop: '44px' }}>
            {/* Divider */}
            <div style={{ display:'flex', alignItems:'center', gap:'16px', marginBottom:'20px' }}>
              <div style={{ flex:1, height:'1px', background:'rgba(255,255,255,0.08)' }} />
              <span style={{ fontSize:'0.6rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.2em', color:'rgba(255,255,255,0.3)' }}>
                Or Access Demo
              </span>
              <div style={{ flex:1, height:'1px', background:'rgba(255,255,255,0.08)' }} />
            </div>

            <p style={{ textAlign:'center', fontSize:'0.85rem', color:'rgba(255,255,255,0.5)', marginBottom:'20px' }}>
              Select a role to view a personalized dashboard experience.
            </p>

            {/* Role pills */}
            <div style={{ display:'flex', justifyContent:'center', gap:'12px', flexWrap:'wrap' }}>
              {DEMO_ROLES.map(d => (
                <button key={d.role} type="button" onClick={() => fillDemo(d)} style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 22px',
                  borderRadius: '9999px',
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: 'rgba(255,255,255,0.03)',
                  color: 'rgba(255,255,255,0.85)',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; }}
                >
                  <span style={{ width:'8px', height:'8px', borderRadius:'50%', background:d.dot, boxShadow:`0 0 8px ${d.dot}60` }} />
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer (absolute bottom) */}
        <p style={{
          position: 'absolute',
          bottom: '24px',
          left: 0,
          right: 0,
          textAlign: 'center',
          fontSize: '0.55rem',
          fontWeight: 700,
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          color: '#334155',
        }}>
          © 2024 EDUCORE INSTITUTIONAL SYSTEMS. PRECISION & AUTHORITY.
        </p>
      </div>

      {/* CSS to show left panel on desktop */}
      <style>{`
        @media (min-width: 1024px) {
          .login-left-panel { display: flex !important; flex-direction: column; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
