import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Box, Cpu, FolderOpen, Workflow, BarChart3, CreditCard, Settings,
  Bell, ChevronRight, Menu, X, LogOut, User,
} from 'lucide-react';
import { StatusBadge } from '@/components/ui';
import { useAuthStore, useRuntimeStore } from '@/stores';
import { cn } from '@/lib/utils';

const sidebarItems = [
  { label: 'Studio', href: '/app/studio', icon: Sparkles },
  { label: 'Models', href: '/app/models', icon: Box },
  { label: 'Runtime', href: '/app/runtime', icon: Cpu },
  { label: 'Projects', href: '/app/projects', icon: FolderOpen },
  { label: 'Builder', href: '/app/builder', icon: Workflow },
  { label: 'Usage', href: '/app/usage', icon: BarChart3 },
  { label: 'Billing', href: '/app/billing', icon: CreditCard },
  { label: 'Settings', href: '/app/settings', icon: Settings },
];

export function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const runtimeStatus = useRuntimeStore((s) => s.status);
  const demoUserName = localStorage.getItem('nexora-demo-name');
  const demoUserEmail = localStorage.getItem('nexora-demo-email');

  const currentPage = sidebarItems.find((item) =>
    location.pathname.startsWith(item.href),
  );

  const handleLogout = () => {
    localStorage.removeItem('nexora-demo-token');
    localStorage.removeItem('nexora-demo-name');
    localStorage.removeItem('nexora-demo-email');
    localStorage.removeItem('nexora-demo-role');
    localStorage.removeItem('nexora-demo-occupation');
    logout();
    navigate('/auth/login');
  };

  return (
    <div className="h-screen flex bg-bg-primary overflow-hidden">
      {/* ---- Desktop Sidebar ---- */}
      <aside className="hidden lg:flex w-56 flex-col border-r border-border bg-bg-secondary shrink-0">
        {/* Logo */}
        <div className="h-14 flex items-center px-5 border-b border-border">
          <Link to="/app/studio" className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-white flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-sm bg-black" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-text-primary">
              NEXORA AI
            </span>
          </Link>
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-3 py-4 space-y-0.5" aria-label="Application navigation">
          {sidebarItems.map((item) => {
            const isActive = location.pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                  isActive
                    ? 'bg-surface-3 text-text-primary font-medium'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface-2',
                )}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User section */}
        <div className="p-3 border-t border-border">
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-surface-2 transition-colors cursor-pointer group">
            <div className="w-7 h-7 rounded-full bg-surface-3 flex items-center justify-center text-text-secondary">
              <User className="w-3.5 h-3.5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-text-primary truncate">{demoUserName || user?.name || 'User'}</p>
              <p className="text-[10px] text-text-muted truncate">{demoUserEmail || user?.email || ''}</p>
            </div>
            <button
              onClick={handleLogout}
              className="opacity-0 group-hover:opacity-100 p-1 rounded text-text-muted hover:text-text-primary transition-all cursor-pointer"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* ---- Mobile sidebar overlay ---- */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -256 }}
              animate={{ x: 0 }}
              exit={{ x: -256 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed top-0 left-0 bottom-0 w-56 bg-bg-secondary border-r border-border z-50 flex flex-col lg:hidden"
            >
              <div className="h-14 flex items-center justify-between px-5 border-b border-border">
                <span className="text-sm font-semibold tracking-[0.08em] text-text-primary">NEXORA AI</span>
                <button onClick={() => setSidebarOpen(false)} className="p-1 text-text-muted hover:text-text-primary cursor-pointer" aria-label="Close sidebar">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="flex-1 px-3 py-4 space-y-0.5">
                {sidebarItems.map((item) => {
                  const isActive = location.pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                        isActive
                          ? 'bg-surface-3 text-text-primary font-medium'
                          : 'text-text-secondary hover:text-text-primary hover:bg-surface-2',
                      )}
                    >
                      <item.icon className="w-4 h-4 shrink-0" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ---- Main content ---- */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-14 flex items-center justify-between px-4 lg:px-6 border-b border-border bg-bg-primary shrink-0">
          <div className="flex items-center gap-3">
            {/* Mobile menu button */}
            <button
              className="lg:hidden p-1.5 text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumb */}
            <div className="flex items-center gap-1.5 text-sm">
              <span className="text-text-muted">NEXORA AI</span>
              <ChevronRight className="w-3.5 h-3.5 text-text-faint" />
              <span className="text-text-primary font-medium">{currentPage?.label ?? 'Dashboard'}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Runtime status */}
            <StatusBadge status={runtimeStatus} />

            {/* Notifications */}
            <button
              className="p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-2 transition-colors cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
            </button>

            {/* Desktop profile */}
            <div className="hidden lg:flex items-center gap-2 pl-3 border-l border-border">
              <div className="w-7 h-7 rounded-full bg-surface-3 flex items-center justify-center text-text-secondary">
                <User className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="h-full bg-bg-primary"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
