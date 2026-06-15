import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap, LayoutDashboard, Users, Building2, BookOpen,
  BarChart3, Settings, LogOut, Plus, Search, MoreHorizontal,
  Edit3, UserX, UserCheck, Trash2, KeyRound, X, Save,
  Loader2, TrendingUp, ShieldCheck, UserCircle, Menu, Upload,
} from 'lucide-react';
import { supabase, type DbUser } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';
import SectionImport from './SectionImport';

type Section = 'dashboard' | 'users' | 'universities' | 'majors' | 'admission' | 'rules' | 'import';

type Modal =
  | { type: 'create' }
  | { type: 'edit'; user: DbUser }
  | { type: 'reset'; user: DbUser }
  | { type: 'delete'; user: DbUser }
  | null;

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

async function callAdminFn(action: string, payload: Record<string, unknown>) {
  const { data: { session } } = await supabase.auth.getSession();
  const res = await fetch(`${SUPABASE_URL}/functions/v1/admin-users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session?.access_token ?? ''}`,
      apikey: SUPABASE_ANON_KEY,
    },
    body: JSON.stringify({ action, ...payload }),
  });
  return res.json() as Promise<{ success?: boolean; error?: string }>;
}

const NAV = [
  { id: 'dashboard',    icon: LayoutDashboard, label: '控制台' },
  { id: 'users',        icon: Users,           label: '用户管理' },
  { id: 'import',       icon: Upload,          label: '数据导入' },
  { id: 'universities', icon: Building2,        label: '院校管理' },
  { id: 'majors',       icon: BookOpen,         label: '专业管理' },
  { id: 'admission',    icon: BarChart3,        label: '录取数据' },
  { id: 'rules',        icon: Settings,         label: '推荐规则' },
] as const;

export default function AdminPage() {
  const navigate = useNavigate();
  const { profile, signOut } = useAuth();
  const [section, setSection] = useState<Section>('users');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => { await signOut(); navigate('/login'); };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top header */}
      <header className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white h-14 flex items-center px-4 gap-3 shrink-0 z-30 sticky top-0">
        <button
          className="lg:hidden w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
          onClick={() => setSidebarOpen(v => !v)}
        >
          <Menu className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow">
            <GraduationCap className="w-4 h-4" />
          </div>
          <span className="font-bold text-base">高考志愿助手</span>
          <span className="hidden sm:inline text-blue-200/40 text-sm">管理后台</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-xl">
            <div className="w-6 h-6 rounded-full bg-blue-400/30 flex items-center justify-center text-xs font-bold">
              {(profile?.name ?? 'A')[0]}
            </div>
            <span className="text-sm hidden sm:inline">{profile?.name ?? '管理员'}</span>
          </div>
          <button
            onClick={handleSignOut}
            className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
            title="退出登录"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar overlay (mobile) */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside className={`
          fixed top-14 bottom-0 left-0 w-56 bg-white border-r border-slate-100 z-20 flex flex-col
          transition-transform duration-200
          lg:static lg:translate-x-0 lg:top-auto lg:z-auto
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
            {NAV.map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                onClick={() => { setSection(id as Section); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  section === id
                    ? 'bg-blue-50 text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${section === id ? 'text-blue-500' : 'text-slate-400'}`} />
                {label}
              </button>
            ))}
          </nav>
          <div className="p-3 border-t border-slate-100">
            <div className="px-3 py-2 text-xs text-slate-400">v2.0 · Admin</div>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {section === 'dashboard' && <SectionDashboard />}
          {section === 'users'     && <SectionUsers />}
          {section === 'import'    && <SectionImport />}
          {section !== 'dashboard' && section !== 'users' && section !== 'import' && (
            <Placeholder label={NAV.find(n => n.id === section)?.label ?? ''} />
          )}
        </main>
      </div>
    </div>
  );
}

// ─── Dashboard overview ───────────────────────────────────────────────────────
function SectionDashboard() {
  const [counts, setCounts] = useState({ total: 0, active: 0, disabled: 0, admins: 0 });
  useEffect(() => {
    supabase.from('users').select('role,status').then(({ data }) => {
      if (!data) return;
      setCounts({
        total: data.length,
        active: data.filter(u => u.status === 'active').length,
        disabled: data.filter(u => u.status === 'disabled').length,
        admins: data.filter(u => u.role === 'admin').length,
      });
    });
  }, []);

  const cards = [
    { icon: Users,     label: '总用户数', value: counts.total,    color: 'from-blue-500 to-blue-600' },
    { icon: UserCheck, label: '活跃用户', value: counts.active,   color: 'from-emerald-500 to-emerald-600' },
    { icon: UserX,     label: '已禁用',   value: counts.disabled, color: 'from-red-500 to-red-600' },
    { icon: ShieldCheck, label: '管理员', value: counts.admins,   color: 'from-amber-500 to-amber-600' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">控制台</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map(c => (
          <div key={c.label} className="bg-white rounded-2xl p-5 border border-slate-100 hover:shadow-md transition-shadow">
            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center mb-3`}>
              <c.icon className="w-4 h-4 text-white" />
            </div>
            <p className="text-2xl font-bold text-slate-900">{c.value}</p>
            <p className="text-sm text-slate-500 mt-0.5">{c.label}</p>
          </div>
        ))}
      </div>
      <div className="bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl p-8 text-white">
        <TrendingUp className="w-8 h-8 mb-3 opacity-80" />
        <h2 className="text-xl font-bold mb-1">欢迎使用管理后台</h2>
        <p className="text-white/70 text-sm">在左侧菜单中管理用户、院校、专业和录取数据。</p>
      </div>
    </div>
  );
}

// ─── User management ──────────────────────────────────────────────────────────
const EMPTY_CREATE = { name: '', email: '', password: '', role: 'user' as 'user' | 'admin', status: 'active' as 'active' | 'disabled' };
const EMPTY_EDIT   = { name: '', role: 'user' as 'user' | 'admin', status: 'active' as 'active' | 'disabled' };

function SectionUsers() {
  const { profile: currentProfile } = useAuth();
  const isSuperAdmin = currentProfile?.role === 'super_admin';
  const [users, setUsers] = useState<DbUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<Modal>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [createForm, setCreateForm] = useState(EMPTY_CREATE);
  const [editForm, setEditForm] = useState(EMPTY_EDIT);
  const [resetPwd, setResetPwd] = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });
    if (err) setError(err.message);
    else setUsers(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const filtered = users
    .filter(u => isSuperAdmin || u.role !== 'super_admin')
    .filter(u =>
      [u.name, u.email ?? '', u.province].some(f => f.toLowerCase().includes(search.toLowerCase()))
    );

  const openEdit = (user: DbUser) => {
    setEditForm({ name: user.name, role: user.role, status: user.status });
    setModal({ type: 'edit', user });
    setMenuId(null);
  };

  const toggleStatus = async (user: DbUser) => {
    setMenuId(null);
    const next = user.status === 'active' ? 'disabled' : 'active';
    const { error: err } = await supabase.from('users').update({ status: next }).eq('id', user.id);
    if (err) setError(err.message);
    else setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: next } : u));
  };

  const handleCreate = async () => {
    if (!createForm.email || !createForm.password) return;
    setSaving(true); setError(null);
    const result = await callAdminFn('create-user', {
      email: createForm.email,
      password: createForm.password,
      name: createForm.name || createForm.email.split('@')[0],
      role: createForm.role,
      status: createForm.status,
    });
    setSaving(false);
    if (result.error) { setError(result.error); return; }
    setModal(null);
    setCreateForm(EMPTY_CREATE);
    fetchUsers();
  };

  const handleEdit = async () => {
    if (modal?.type !== 'edit') return;
    setSaving(true); setError(null);
    const { error: err } = await supabase
      .from('users')
      .update({ name: editForm.name, role: editForm.role, status: editForm.status })
      .eq('id', modal.user.id);
    setSaving(false);
    if (err) { setError(err.message); return; }
    setUsers(prev => prev.map(u => u.id === modal.user.id ? { ...u, ...editForm } : u));
    setModal(null);
  };

  const handleResetPwd = async () => {
    if (modal?.type !== 'reset' || !resetPwd) return;
    setSaving(true); setError(null);
    const result = await callAdminFn('reset-password', { authId: modal.user.auth_id, newPassword: resetPwd });
    setSaving(false);
    if (result.error) { setError(result.error); return; }
    setModal(null);
    setResetPwd('');
  };

  const handleDelete = async () => {
    if (modal?.type !== 'delete') return;
    setSaving(true); setError(null);
    const result = await callAdminFn('delete-user', { authId: modal.user.auth_id });
    setSaving(false);
    if (result.error) { setError(result.error); return; }
    setUsers(prev => prev.filter(u => u.id !== modal.user.id));
    setModal(null);
  };

  const stats = {
    total: users.length,
    active: users.filter(u => u.status === 'active').length,
    disabled: users.filter(u => u.status === 'disabled').length,
  };

  return (
    <div onClick={() => menuId && setMenuId(null)}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">用户管理</h1>
        <button
          onClick={() => { setCreateForm(EMPTY_CREATE); setModal({ type: 'create' }); }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl text-sm font-semibold hover:from-blue-600 hover:to-cyan-500 shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />创建用户
        </button>
      </div>

      {error && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: '总用户', value: stats.total, color: 'text-blue-600 bg-blue-50' },
          { label: '活跃', value: stats.active, color: 'text-emerald-600 bg-emerald-50' },
          { label: '已禁用', value: stats.disabled, color: 'text-red-600 bg-red-50' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl p-4 border border-slate-100 flex items-center gap-3">
            <span className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold ${s.color}`}>{s.value}</span>
            <span className="text-sm text-slate-600">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Table card */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-3">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="搜索用户名、邮箱..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-transparent transition-all"
            />
          </div>
          <span className="text-sm text-slate-400 shrink-0">{filtered.length} 位用户</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 gap-2 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">加载中...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50/80">
                  {['用户', '邮箱', '角色', '状态', '注册时间', '操作'].map((h, i) => (
                    <th
                      key={h}
                      className={`px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider ${i === 5 ? 'text-right' : 'text-left'}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(user => (
                  <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 ${
                          user.status === 'active' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-400'
                        }`}>
                          {user.name[0]?.toUpperCase()}
                        </div>
                        <span className="font-medium text-slate-900">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-500 max-w-[200px] truncate">{user.email ?? '—'}</td>
                    <td className="px-5 py-4">
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                        user.role === 'super_admin' ? 'bg-slate-800 text-slate-100'
                        : user.role === 'admin' ? 'bg-amber-50 text-amber-700'
                        : 'bg-slate-100 text-slate-600'
                      }`}>
                        {user.role === 'super_admin' ? '超管' : user.role === 'admin' ? '管理员' : '用户'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                        user.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                      }`}>
                        {user.status === 'active' ? '正常' : '已禁用'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-400 whitespace-nowrap">
                      {user.created_at ? user.created_at.split('T')[0] : '—'}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="relative inline-block" onClick={e => e.stopPropagation()}>
                        <button
                          onClick={() => setMenuId(menuId === user.id ? null : user.id)}
                          className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center transition-colors"
                        >
                          <MoreHorizontal className="w-4 h-4 text-slate-400" />
                        </button>
                        {menuId === user.id && (
                          <div className="absolute right-0 top-full mt-1 w-40 bg-white border border-slate-200 rounded-xl shadow-xl z-20 overflow-hidden">
                            <button onClick={() => openEdit(user)} className="w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                              <Edit3 className="w-3.5 h-3.5 text-slate-400" />编辑
                            </button>
                            <button
                              onClick={() => { setModal({ type: 'reset', user }); setMenuId(null); setResetPwd(''); }}
                              className="w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                            >
                              <KeyRound className="w-3.5 h-3.5 text-slate-400" />重置密码
                            </button>
                            <button
                              onClick={() => toggleStatus(user)}
                              className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-2 ${
                                user.status === 'active' ? 'text-orange-600 hover:bg-orange-50' : 'text-emerald-600 hover:bg-emerald-50'
                              }`}
                            >
                              {user.status === 'active'
                                ? <><UserX className="w-3.5 h-3.5" />禁用</>
                                : <><UserCheck className="w-3.5 h-3.5" />启用</>
                              }
                            </button>
                            <div className="border-t border-slate-100" />
                            <button
                              onClick={() => { setModal({ type: 'delete', user }); setMenuId(null); }}
                              className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                            >
                              <Trash2 className="w-3.5 h-3.5" />删除
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && !loading && (
              <div className="py-16 text-center">
                <UserCircle className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                <p className="text-slate-400 text-sm">暂无匹配用户</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Modals ── */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setModal(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 z-50" onClick={e => e.stopPropagation()}>

            {/* Create modal */}
            {modal.type === 'create' && (
              <>
                <ModalHeader title="创建用户" onClose={() => setModal(null)} />
                <div className="space-y-4">
                  <ModalField label="用户名" value={createForm.name} onChange={v => setCreateForm(f => ({ ...f, name: v }))} placeholder="请输入用户名" />
                  <ModalField label="邮箱" required value={createForm.email} onChange={v => setCreateForm(f => ({ ...f, email: v }))} placeholder="请输入邮箱" type="email" />
                  <ModalField label="密码" required value={createForm.password} onChange={v => setCreateForm(f => ({ ...f, password: v }))} placeholder="至少6个字符" type="password" />
                  <RoleToggle value={createForm.role} onChange={v => setCreateForm(f => ({ ...f, role: v }))} />
                  <StatusToggle value={createForm.status} onChange={v => setCreateForm(f => ({ ...f, status: v }))} />
                </div>
                <ModalActions
                  onCancel={() => setModal(null)}
                  onConfirm={handleCreate}
                  confirmLabel="创建用户"
                  disabled={!createForm.email || createForm.password.length < 6 || saving}
                  saving={saving}
                />
              </>
            )}

            {/* Edit modal */}
            {modal.type === 'edit' && (
              <>
                <ModalHeader title="编辑用户" onClose={() => setModal(null)} />
                <div className="space-y-4">
                  <ModalField label="用户名" required value={editForm.name} onChange={v => setEditForm(f => ({ ...f, name: v }))} placeholder="请输入用户名" />
                  <div>
                    <label className="block text-sm text-slate-500 mb-1">邮箱（不可修改）</label>
                    <div className="px-4 py-2.5 bg-slate-50 rounded-xl text-sm text-slate-400 border border-slate-200">{modal.user.email ?? '—'}</div>
                  </div>
                  <RoleToggle value={editForm.role} onChange={v => setEditForm(f => ({ ...f, role: v }))} />
                  <StatusToggle value={editForm.status} onChange={v => setEditForm(f => ({ ...f, status: v }))} />
                </div>
                <ModalActions
                  onCancel={() => setModal(null)}
                  onConfirm={handleEdit}
                  confirmLabel="保存修改"
                  disabled={!editForm.name || saving}
                  saving={saving}
                />
              </>
            )}

            {/* Reset password modal */}
            {modal.type === 'reset' && (
              <>
                <ModalHeader title="重置密码" onClose={() => setModal(null)} />
                <p className="text-sm text-slate-500 mb-4">
                  为 <span className="font-medium text-slate-700">{modal.user.name}</span> 设置新密码
                </p>
                <ModalField
                  label="新密码"
                  required
                  value={resetPwd}
                  onChange={setResetPwd}
                  placeholder="至少6个字符"
                  type="password"
                />
                <ModalActions
                  onCancel={() => setModal(null)}
                  onConfirm={handleResetPwd}
                  confirmLabel="确认重置"
                  disabled={resetPwd.length < 6 || saving}
                  saving={saving}
                />
              </>
            )}

            {/* Delete confirmation */}
            {modal.type === 'delete' && (
              <>
                <ModalHeader title="删除用户" onClose={() => setModal(null)} />
                <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-100 rounded-xl mb-5">
                  <Trash2 className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-red-700">此操作无法撤销</p>
                    <p className="text-sm text-red-600 mt-0.5">
                      将永久删除用户 <span className="font-medium">{modal.user.name}</span>（{modal.user.email}）及其所有数据。
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setModal(null)} className="flex-1 py-2.5 bg-slate-100 text-slate-600 font-medium rounded-xl hover:bg-slate-200 transition-colors text-sm">
                    取消
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={saving}
                    className="flex-1 py-2.5 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600 transition-colors text-sm flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    确认删除
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Placeholder section ─────────────────────────────────────────────────────
function Placeholder({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-96 text-center">
      <Settings className="w-12 h-12 text-slate-200 mb-4" />
      <h2 className="text-xl font-bold text-slate-700 mb-2">{label}</h2>
      <p className="text-slate-400 text-sm">该模块正在建设中，敬请期待</p>
    </div>
  );
}

// ─── Shared modal sub-components ─────────────────────────────────────────────
function ModalHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="flex items-center justify-between mb-5">
      <h3 className="text-lg font-bold text-slate-900">{title}</h3>
      <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center transition-colors">
        <X className="w-4 h-4 text-slate-500" />
      </button>
    </div>
  );
}

function ModalField({
  label, value, onChange, placeholder, type = 'text', required = false,
}: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; type?: string; required?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-300 transition-all"
      />
    </div>
  );
}

function RoleToggle({ value, onChange }: { value: 'user' | 'admin'; onChange: (v: 'user' | 'admin') => void }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">角色</label>
      <div className="flex gap-2">
        {(['user', 'admin'] as const).map(r => (
          <button
            key={r}
            type="button"
            onClick={() => onChange(r)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${
              value === r ? 'bg-blue-500 text-white shadow-md shadow-blue-500/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {r === 'user' ? '普通用户' : '管理员'}
          </button>
        ))}
      </div>
    </div>
  );
}

function StatusToggle({ value, onChange }: { value: 'active' | 'disabled'; onChange: (v: 'active' | 'disabled') => void }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">状态</label>
      <div className="flex gap-2">
        {(['active', 'disabled'] as const).map(s => (
          <button
            key={s}
            type="button"
            onClick={() => onChange(s)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${
              value === s
                ? s === 'active' ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20' : 'bg-red-500 text-white shadow-md shadow-red-500/20'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {s === 'active' ? '正常' : '禁用'}
          </button>
        ))}
      </div>
    </div>
  );
}

function ModalActions({
  onCancel, onConfirm, confirmLabel, disabled, saving,
}: {
  onCancel: () => void; onConfirm: () => void; confirmLabel: string;
  disabled: boolean; saving: boolean;
}) {
  return (
    <div className="flex gap-3 mt-6">
      <button onClick={onCancel} className="flex-1 py-2.5 bg-slate-100 text-slate-600 font-medium rounded-xl hover:bg-slate-200 transition-colors text-sm">
        取消
      </button>
      <button
        onClick={onConfirm}
        disabled={disabled}
        className="flex-1 py-2.5 font-semibold rounded-xl text-sm flex items-center justify-center gap-2 transition-all bg-gradient-to-r from-blue-500 to-cyan-400 text-white shadow-lg shadow-blue-500/20 hover:from-blue-600 hover:to-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        {confirmLabel}
      </button>
    </div>
  );
}
