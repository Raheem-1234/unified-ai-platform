import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Palette, Cpu, Box, Bell, Shield } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { useAuthStore, useRuntimeStore } from '@/stores';
import { cn } from '@/lib/utils';

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'runtime', label: 'Runtime', icon: Cpu },
  { id: 'models', label: 'Models', icon: Box },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
] as const;

type TabId = (typeof tabs)[number]['id'];

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabId>('profile');
  const user = useAuthStore((s) => s.user);
  const runtime = useRuntimeStore((s) => s.runtime);

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-text-primary mb-2">Settings</h1>
        <p className="text-sm text-text-muted">Manage your account and preferences.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Tab navigation */}
        <nav className="lg:w-48 shrink-0 flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm whitespace-nowrap transition-colors cursor-pointer',
                activeTab === tab.id
                  ? 'bg-surface-3 text-text-primary font-medium'
                  : 'text-text-secondary hover:text-text-primary hover:bg-surface-2',
              )}
            >
              <tab.icon className="w-4 h-4 shrink-0" />
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Tab content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="flex-1"
        >
          {activeTab === 'profile' && (
            <div className="rounded-2xl bg-surface-1 border border-border p-6 space-y-5">
              <h3 className="text-sm font-medium text-text-primary">Profile</h3>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-full bg-surface-3 border border-border flex items-center justify-center">
                  <User className="w-6 h-6 text-text-muted" />
                </div>
                <div>
                  <p className="text-sm font-medium text-text-primary">{user?.name}</p>
                  <p className="text-xs text-text-muted">{user?.email}</p>
                </div>
              </div>
              <Input id="display-name" label="Display name" defaultValue={user?.name} />
              <Input id="email" label="Email" defaultValue={user?.email} type="email" />
              <Button size="sm">Save changes</Button>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="rounded-2xl bg-surface-1 border border-border p-6">
              <h3 className="text-sm font-medium text-text-primary mb-4">Appearance</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-text-primary font-medium">Theme</p>
                    <p className="text-[10px] text-text-muted">Currently locked to dark mode.</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-md text-xs bg-surface-3 text-text-muted">Dark</span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-text-primary font-medium">Reduced motion</p>
                    <p className="text-[10px] text-text-muted">Respects system preferences.</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-md text-xs bg-surface-3 text-text-muted">System</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'runtime' && (
            <div className="rounded-2xl bg-surface-1 border border-border p-6">
              <h3 className="text-sm font-medium text-text-primary mb-4">Runtime Preferences</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-text-primary font-medium">Preferred runtime</p>
                    <p className="text-[10px] text-text-muted">Default compute environment for new sessions.</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-md text-xs bg-surface-3 text-text-secondary capitalize">
                    {runtime?.type ?? 'Not set'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-text-primary font-medium">Auto-connect</p>
                    <p className="text-[10px] text-text-muted">Automatically connect on app start.</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-md text-xs bg-surface-3 text-text-muted">Off</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'models' && (
            <div className="rounded-2xl bg-surface-1 border border-border p-6">
              <h3 className="text-sm font-medium text-text-primary mb-4">Model Preferences</h3>
              <p className="text-xs text-text-muted">Model preferences and default configurations will be available in a future update.</p>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="rounded-2xl bg-surface-1 border border-border p-6">
              <h3 className="text-sm font-medium text-text-primary mb-4">Notifications</h3>
              <p className="text-xs text-text-muted">Notification preferences will be available in a future update.</p>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="rounded-2xl bg-surface-1 border border-border p-6">
              <h3 className="text-sm font-medium text-text-primary mb-4">Security</h3>
              <div className="space-y-4">
                <Button variant="outline" size="sm">Change password</Button>
                <div className="border-t border-border pt-4">
                  <p className="text-xs text-text-muted">Two-factor authentication and session management will be available in a future update.</p>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
