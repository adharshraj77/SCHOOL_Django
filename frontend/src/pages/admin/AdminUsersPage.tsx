import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, Plus, Search, Edit2, Trash2, UserCheck, UserX } from 'lucide-react';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import StatCard from '../../components/ui/StatCard';
import api from '../../lib/api';

const ROLES = ['admin', 'teacher', 'student', 'parent', 'staff'] as const;

function UserForm({ initial, onSave, onClose }: { initial?: any; onSave: (d: any) => void; onClose: () => void }) {
  const [form, setForm] = useState({
    first_name: initial?.first_name || '',
    last_name:  initial?.last_name  || '',
    email:      initial?.email      || '',
    phone:      initial?.phone      || '',
    role:       initial?.role       || 'student',
    password:   '',
    is_active:  initial?.is_active !== false,
  });

  const set = (k: string, v: any) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: any = { ...form };
    if (initial && !form.password) delete payload.password;
    onSave(payload);
  };

  return (
    <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.875rem' }}>
        <div className="form-group">
          <label className="form-label">First Name *</label>
          <input className="input" required value={form.first_name} onChange={e => set('first_name', e.target.value)} placeholder="John" />
        </div>
        <div className="form-group">
          <label className="form-label">Last Name *</label>
          <input className="input" required value={form.last_name} onChange={e => set('last_name', e.target.value)} placeholder="Smith" />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Email Address *</label>
        <input className="input" type="email" required value={form.email} onChange={e => set('email', e.target.value)} placeholder="john@school.edu" />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.875rem' }}>
        <div className="form-group">
          <label className="form-label">Role *</label>
          <select className="input" value={form.role} onChange={e => set('role', e.target.value)} style={{ appearance:'auto' }}>
            {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Phone</label>
          <input className="input" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 99999 00000" />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">{initial ? 'New Password (leave blank to keep)' : 'Password *'}</label>
        <input className="input" type="password" required={!initial} minLength={8}
          value={form.password} onChange={e => set('password', e.target.value)} placeholder="Min 8 characters" />
      </div>

      <label style={{ display:'flex', alignItems:'center', gap:'0.625rem', cursor:'pointer', fontSize:'0.875rem', color:'var(--txt-secondary)', fontWeight:500 }}>
        <input type="checkbox" checked={form.is_active} onChange={e => set('is_active', e.target.checked)} />
        Account is active
      </label>

      <div style={{ display:'flex', gap:'0.75rem', justifyContent:'flex-end', marginTop:'0.5rem' }}>
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary">{initial ? 'Save Changes' : 'Create User'}</button>
      </div>
    </form>
  );
}

export default function AdminUsersPage() {
  const [search, setSearch]         = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [modal, setModal]           = useState<'add' | 'edit' | null>(null);
  const [selected, setSelected]     = useState<any>(null);
  const qc                          = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['users', roleFilter],
    queryFn: () => api.get('/users/', { params: { role: roleFilter || undefined } }).then(r => r.data),
  });

  const { data: stats } = useQuery({
    queryKey: ['user-stats'],
    queryFn: () => api.get('/users/stats/').then(r => r.data),
  });

  const createMut = useMutation({
    mutationFn: (d: any) => api.post('/users/', d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); qc.invalidateQueries({ queryKey: ['user-stats'] }); setModal(null); },
  });

  const updateMut = useMutation({
    mutationFn: ({ id, d }: { id: string; d: any }) => api.patch(`/users/${id}/`, d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); setModal(null); },
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => api.delete(`/users/${id}/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });

  const users = data?.results || data || [];
  const filtered = users.filter((u: any) =>
    !search || u.full_name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const roleBadge = (role: string) => {
    const m: Record<string, string> = { admin:'badge-purple', teacher:'badge-teal', student:'badge-sky', parent:'badge-yellow', staff:'badge-blue' };
    return <span className={`badge ${m[role] || 'badge-blue'}`}>{role}</span>;
  };

  const cols = [
    {
      key: 'full_name', header: 'User',
      render: (u: any) => (
        <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
          <div style={{ width:32, height:32, borderRadius:'50%', background:'linear-gradient(135deg,#4F46E5,#7C3AED)', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.75rem', fontWeight:700, flexShrink:0 }}>
            {u.first_name?.[0]}{u.last_name?.[0]}
          </div>
          <div>
            <p style={{ fontSize:'0.8125rem', fontWeight:600, color:'var(--txt-primary)' }}>{u.full_name}</p>
            <p style={{ fontSize:'0.75rem', color:'var(--txt-muted)' }}>{u.email}</p>
          </div>
        </div>
      ),
    },
    { key:'role', header:'Role', render:(u:any) => roleBadge(u.role) },
    { key:'phone', header:'Phone', render:(u:any) => <span style={{ fontSize:'0.8rem', color:'var(--txt-secondary)' }}>{u.phone || '—'}</span> },
    {
      key:'is_active', header:'Status',
      render:(u:any) => (
        <span className={`badge ${u.is_active ? 'badge-green' : 'badge-red'}`}>
          {u.is_active ? <UserCheck size={10} /> : <UserX size={10} />}
          {u.is_active ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    { key:'date_joined', header:'Joined', render:(u:any) => <span style={{ fontSize:'0.8rem', color:'var(--txt-muted)' }}>{new Date(u.date_joined).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</span> },
  ];

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'1.5rem' }}>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <Users size={20} style={{ color:'#818CF8' }} /> User Management
          </h1>
          <p className="page-subtitle">{filtered.length} users · Full CRUD control</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setSelected(null); setModal('add'); }}>
          <Plus size={15} /> Add User
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))' }}>
        <StatCard title="All Users"  value={(stats ? Object.values(stats as Record<string,number>).reduce((a,b)=>a+b,0) : 0)} icon={<Users size={18}/>} color="admin" delay={0} />
        <StatCard title="Students"   value={stats?.student || 0}  icon={<Users size={18}/>} color="student" delay={0.05} />
        <StatCard title="Teachers"   value={stats?.teacher || 0}  icon={<UserCheck size={18}/>} color="teacher" delay={0.1} />
        <StatCard title="Admin Staff" value={stats?.admin || 0}   icon={<UserCheck size={18}/>} color="warning" delay={0.15} />
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap', alignItems:'center' }}>
        <div style={{ position:'relative', flex:1, minWidth:'200px' }}>
          <Search size={14} style={{ position:'absolute', left:'0.75rem', top:'50%', transform:'translateY(-50%)', color:'var(--txt-muted)' }} />
          <input id="user-search" className="input" style={{ paddingLeft:'2.25rem' }}
            placeholder="Search by name or email…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="tabs">
          {['', 'admin', 'teacher', 'student'].map(r => (
            <button key={r} className={`tab ${roleFilter === r ? 'active' : ''}`} onClick={() => setRoleFilter(r)}>
              {r ? r.charAt(0).toUpperCase() + r.slice(1) : 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={cols}
        data={filtered}
        isLoading={isLoading}
        emptyMessage="No users match your search"
        actions={(u) => (
          <div style={{ display:'flex', gap:'0.375rem' }}>
            <button className="btn btn-sm btn-secondary" style={{ padding:'0.3rem 0.5rem' }}
              onClick={() => { setSelected(u); setModal('edit'); }}>
              <Edit2 size={13} />
            </button>
            <button className="btn btn-sm btn-danger" style={{ padding:'0.3rem 0.5rem' }}
              onClick={() => { if (window.confirm(`Delete ${u.full_name}?`)) deleteMut.mutate(u.id); }}>
              <Trash2 size={13} />
            </button>
          </div>
        )}
      />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={!!modal}
        onClose={() => setModal(null)}
        title={modal === 'edit' ? 'Edit User' : 'Add New User'}
        subtitle={modal === 'edit' ? selected?.full_name : 'Create a new user account'}
      >
        <UserForm
          initial={modal === 'edit' ? selected : undefined}
          onSave={(d) => {
            if (modal === 'edit') updateMut.mutate({ id: selected.id, d });
            else createMut.mutate(d);
          }}
          onClose={() => setModal(null)}
        />
      </Modal>
    </div>
  );
}
