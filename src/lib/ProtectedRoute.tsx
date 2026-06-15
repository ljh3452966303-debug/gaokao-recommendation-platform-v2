import { Navigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';

function Spinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
    </div>
  );
}

/** Redirects to /login if not authenticated. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!session) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

/** Redirects to /dashboard if not an admin. */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { session, profile, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!session) return <Navigate to="/login" replace />;
  if (profile && profile.role !== 'admin' && profile.role !== 'super_admin') return <Navigate to="/dashboard" replace />;
  // profile still loading (null but session exists) — wait
  if (!profile) return <Spinner />;
  return <>{children}</>;
}
