import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Eye, EyeOff, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { data, error: signInErr } = await supabase.auth.signInWithPassword({ email, password });

    if (signInErr || !data.user) {
      setLoading(false);
      setError('邮箱或密码错误，请重试');
      return;
    }

    // Check account status
    const { data: profile } = await supabase
      .from('users')
      .select('role, status')
      .eq('auth_id', data.user.id)
      .maybeSingle();

    if (profile?.status === 'disabled') {
      await supabase.auth.signOut();
      setLoading(false);
      setError('该账号已被禁用，请联系管理员');
      return;
    }

    // Role-based redirect
    if (profile?.role === 'admin') {
      navigate('/admin');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 relative overflow-hidden px-4 py-8">
      <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="mb-8 text-center">
        <div className="inline-flex items-center justify-center w-[72px] h-[72px] rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 shadow-lg shadow-blue-500/30 mb-5">
          <GraduationCap className="w-9 h-9 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight mb-1">高考志愿助手</h1>
        <p className="text-blue-200/60 text-base">智能推荐，精准填报</p>
      </div>

      <div className="w-full max-w-sm bg-white/[0.07] backdrop-blur-xl border border-white/10 rounded-2xl p-7 shadow-2xl">
        <h2 className="text-xl font-bold text-white mb-6 text-center">账号登录</h2>

        {error && (
          <div className="mb-5 px-3 py-2.5 bg-red-500/10 border border-red-400/20 rounded-xl text-red-300 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-blue-100/70 mb-1.5">邮箱</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="请输入邮箱"
              autoComplete="email"
              required
              className="w-full px-4 py-3 bg-white/[0.06] border border-white/10 rounded-xl text-white placeholder-white/25 focus:outline-none focus:ring-2 focus:ring-blue-400/40 focus:border-transparent transition-all text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-blue-100/70 mb-1.5">密码</label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="请输入密码"
                autoComplete="current-password"
                required
                className="w-full px-4 py-3 pr-11 bg-white/[0.06] border border-white/10 rounded-xl text-white placeholder-white/25 focus:outline-none focus:ring-2 focus:ring-blue-400/40 focus:border-transparent transition-all text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPwd(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-cyan-500 shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm mt-1"
          >
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" />登录中...</> : '登录'}
          </button>
        </form>
      </div>

      <p className="mt-6 text-white/20 text-xs">高考志愿助手 v2.0 · 助力梦想启航</p>
    </div>
  );
}
