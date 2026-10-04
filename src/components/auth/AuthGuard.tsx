import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { services } from '@/lib/api';
import { useAuthStore } from '@/stores';

export function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const setUser = useAuthStore((state) => state.setUser);
  const setLoading = useAuthStore((state) => state.setLoading);

  useEffect(() => {
    let mounted = true;
    void services.auth.getCurrentUser()
      .then((user) => { if (mounted) setUser(user); })
      .catch(() => { if (mounted) setUser(null); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [setLoading, setUser]);

  return <>{children}</>;
}

export function RequireAuth({ children }: { children: React.ReactElement }) {
  const isLoading = useAuthStore((state) => state.isLoading);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  if (isLoading) return <div className="min-h-screen bg-bg-primary" />;
  return isAuthenticated ? children : <Navigate to="/auth/login" replace />;
}

export function PublicOnly({ children }: { children: React.ReactElement }) {
  const isLoading = useAuthStore((state) => state.isLoading);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  if (isLoading) return <div className="min-h-screen bg-bg-primary" />;
  return isAuthenticated ? <Navigate to="/app/studio" replace /> : children;
}
