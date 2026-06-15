import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap, LayoutDashboard, UserCircle, Target, History,
  LogOut, TrendingUp, BookOpen, Star, Users, ChevronRight,
  BarChart3, Sparkles, Menu, X,
} from 'lucide-react';
import { useAuth } from '../lib/AuthContext';

type Section = 'overview' | 'profile' | 'recommendation' | 'history';

const NAV = [
  { id: 'overview',        icon: LayoutDashboard, label: '概览' },
  { id: 'profile',         icon: UserCircle,      label: '个人资料' },
  { id: 'recommendation',  icon: Target,          label: '志愿推荐' },
  { id: 'history',         icon: History,         label: '查询历史' },
] as const;

const STATS = [
  { icon: TrendingUp, label: '今日推荐', value: '2,847', color: 'from-blue-500 to-blue-600' },
  { icon: Users,      label: '在线用户', value: '12,534', color: 'from-cyan-500 to-cyan-600' },
  { icon: Star,       label: '成功录取', value: '98.6%', color: 'from-emerald-500 to-emerald-600' },
  { icon: BookOpen,   label: '院校数据', value: '3,012', color: 'from-amber-500 to-amber-600' },
];

const ANNOUNCEMENTS = [
  { title: '2026年高考志愿填报指南已更新', time: '2小时前', tag: '重要', tagColor: 'bg-red-50 text-red-600' },
  { title: '新增985/211院校历年录取数据', time: '1天前', tag: '数据', tagColor: 'bg-blue-50 text-blue-600' },
  { title: '智能推荐算法V3.0上线', time: '3天前', tag: '更新', tagColor: 'bg-emerald-50 text-emerald-600' },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const { profile, signOut } = useAuth();
  const [section, setSection] = useState<Section>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => { await signOut(); navigate('/login'); };
  const displayName = profile?.name ?? '用户';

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
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-xl">
            <div className="w-6 h-6 rounded-full bg-blue-400/30 flex items-center justify-center text-xs font-bold">
              {displayName[0]}
            </div>
            <span className="text-sm hidden sm:inline">{displayName}</span>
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
          <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Sidebar */}
        <aside className={`
          fixed top-14 bottom-0 left-0 w-56 bg-white border-r border-slate-100 z-20 flex flex-col
          transition-transform duration-200
          lg:static lg:translate-x-0 lg:top-auto lg:z-auto
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <nav className="flex-1 p-3 space-y-0.5">
            {NAV.map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                onClick={() => {
                  if (id === 'recommendation') { navigate('/recommendation'); setSidebarOpen(false); return; }
                  setSection(id as Section);
                  setSidebarOpen(false);
                }}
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
            <div className="px-3 py-2 text-xs text-slate-400">v2.0 · 智能填报</div>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {section === 'overview'  && <SectionOverview name={displayName} onRecommend={() => navigate('/recommendation')} />}
          {section === 'profile'   && <SectionProfile />}
          {section === 'history'   && <SectionHistory />}
        </main>
      </div>
    </div>
  );
}

// ─── Overview ────────────────────────────────────────────────────────────────
function SectionOverview({ name, onRecommend }: { name: string; onRecommend: () => void }) {
  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl p-8 text-white">
        <div className="relative z-10">
          <h2 className="text-2xl font-bold mb-2">欢迎回来，{name}！</h2>
          <p className="text-white/75 mb-6 max-w-lg text-sm">
            距离志愿填报还有不到1个月，快来使用智能推荐，为你的未来精准导航。
          </p>
          <button
            onClick={onRecommend}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-blue-600 font-semibold rounded-xl hover:bg-white/90 transition-all shadow-lg active:scale-[0.98] text-sm"
          >
            <Sparkles className="w-4 h-4" />开始志愿推荐<ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="absolute -bottom-6 -right-6 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STATS.map(s => (
          <div key={s.label} className="bg-white rounded-2xl p-5 border border-slate-100 hover:shadow-md transition-shadow group">
            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
              <s.icon className="w-4 h-4 text-white" />
            </div>
            <p className="text-2xl font-bold text-slate-900">{s.value}</p>
            <p className="text-sm text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div>
        <h3 className="text-base font-bold text-slate-900 mb-3">快捷功能</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Target,   label: '智能推荐', desc: '根据分数精准匹配' },
            { icon: BarChart3, label: '分数线查询', desc: '历年数据一目了然' },
            { icon: BookOpen, label: '院校对比', desc: '多维度对比分析' },
            { icon: TrendingUp, label: '录取概率', desc: '科学预测录取率' },
          ].map(a => (
            <button
              key={a.label}
              onClick={onRecommend}
              className="bg-white rounded-2xl p-5 border border-slate-100 text-left hover:shadow-md transition-all group"
            >
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center mb-3 group-hover:bg-blue-100 transition-colors">
                <a.icon className="w-4 h-4 text-blue-600" />
              </div>
              <p className="font-semibold text-slate-900 text-sm">{a.label}</p>
              <p className="text-xs text-slate-400 mt-0.5">{a.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Announcements */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6">
        <h3 className="text-base font-bold text-slate-900 mb-4">最新公告</h3>
        <div className="space-y-3">
          {ANNOUNCEMENTS.map((item, i) => (
            <div key={i} className="flex items-center gap-3 py-2.5 border-b border-slate-50 last:border-0">
              <span className={`shrink-0 px-2 py-0.5 rounded-md text-xs font-medium ${item.tagColor}`}>{item.tag}</span>
              <p className="text-sm text-slate-700 flex-1">{item.title}</p>
              <span className="text-xs text-slate-400 shrink-0">{item.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Profile ─────────────────────────────────────────────────────────────────
function SectionProfile() {
  const { profile } = useAuth();
  if (!profile) return null;

  const fields = [
    { label: '用户名', value: profile.name },
    { label: '邮箱', value: profile.email ?? '—' },
    { label: '省份', value: profile.province ?? '未设置' },
    { label: '高考分数', value: profile.score ? `${profile.score} 分` : '未填写' },
    { label: '账号角色', value: profile.role === 'admin' ? '管理员' : '学生用户' },
    { label: '账号状态', value: profile.status === 'active' ? '正常' : '已禁用' },
    { label: '注册时间', value: profile.created_at ? profile.created_at.split('T')[0] : '—' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">个人资料</h1>
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden max-w-xl">
        <div className="bg-gradient-to-r from-blue-600 to-cyan-500 p-8 text-white flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-2xl font-bold">
            {profile.name[0]?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold">{profile.name}</h2>
            <p className="text-white/70 text-sm mt-0.5">{profile.email}</p>
          </div>
        </div>
        <div className="divide-y divide-slate-50">
          {fields.map(f => (
            <div key={f.label} className="px-6 py-4 flex items-center justify-between">
              <span className="text-sm text-slate-500">{f.label}</span>
              <span className="text-sm font-medium text-slate-800">{f.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── History ─────────────────────────────────────────────────────────────────
function SectionHistory() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">查询历史</h1>
      <div className="flex flex-col items-center justify-center h-64 bg-white rounded-2xl border border-slate-100 text-center">
        <History className="w-10 h-10 text-slate-200 mb-3" />
        <p className="text-slate-500 font-medium">暂无查询记录</p>
        <p className="text-slate-400 text-sm mt-1">开始使用智能推荐后，历史记录将在这里显示</p>
      </div>
    </div>
  );
}
