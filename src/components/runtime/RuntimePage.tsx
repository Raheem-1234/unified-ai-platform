import { useState } from 'react';
import { motion } from 'framer-motion';
import { Cpu, Monitor, Cloud, Wifi, WifiOff, RotateCcw, Power, HardDrive, MemoryStick, CircuitBoard } from 'lucide-react';
import { Button, StatusBadge } from '@/components/ui';
import { useRuntimeStore } from '@/stores';
import { MOCK_RUNTIME_LOCAL, MOCK_RUNTIME_OPTIONS } from '@/mocks/data';
import { cn } from '@/lib/utils';

export function RuntimePage() {
  const { runtime, status, setRuntime, setStatus } = useRuntimeStore();
  const [connecting, setConnecting] = useState(false);

  const currentHardware = runtime?.hardware ?? MOCK_RUNTIME_LOCAL.hardware;

  const handleConnect = async (optionId: string) => {
    setConnecting(true);
    setStatus('connecting');
    const option = MOCK_RUNTIME_OPTIONS.find((o) => o.id === optionId);
    // Simulate connection
    await new Promise((r) => setTimeout(r, 1500));
    if (option) {
      setRuntime({
        id: option.id,
        type: option.type,
        status: 'connected',
        hardware: option.hardware,
        connectedAt: new Date().toISOString(),
        managedTier: option.managedTier,
      });
    }
    setConnecting(false);
  };

  const handleDisconnect = async () => {
    setStatus('stopping');
    await new Promise((r) => setTimeout(r, 500));
    setRuntime({ ...MOCK_RUNTIME_LOCAL, status: 'disconnected' });
  };

  const handleRestart = async () => {
    setStatus('starting');
    await new Promise((r) => setTimeout(r, 2000));
    setStatus('connected');
  };

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-text-primary mb-2">Runtime</h1>
        <p className="text-sm text-text-muted">Manage your compute environment and hardware connections.</p>
      </div>

      {/* Current runtime status */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-surface-1 border border-border p-6 mb-6"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-surface-3 border border-border flex items-center justify-center">
              {status === 'disconnected' ? <WifiOff className="w-5 h-5 text-text-muted" /> : <Wifi className="w-5 h-5 text-emerald-400" />}
            </div>
            <div>
              <h3 className="text-sm font-medium text-text-primary">Current Runtime</h3>
              <p className="text-xs text-text-muted capitalize">{runtime?.type ?? 'None'} {runtime?.managedTier ? `· ${runtime.managedTier.replace('_', ' ')}` : ''}</p>
            </div>
          </div>
          <StatusBadge status={status} />
        </div>

        {/* Hardware info */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="rounded-lg bg-surface-2 border border-border-subtle p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <Cpu className="w-3 h-3 text-text-muted" />
              <span className="text-[10px] text-text-muted uppercase tracking-wider">CPU</span>
            </div>
            <p className="text-xs text-text-primary font-medium truncate">{currentHardware.cpu}</p>
            <p className="text-[10px] text-text-faint">{currentHardware.cpuCores} cores</p>
          </div>
          <div className="rounded-lg bg-surface-2 border border-border-subtle p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <MemoryStick className="w-3 h-3 text-text-muted" />
              <span className="text-[10px] text-text-muted uppercase tracking-wider">RAM</span>
            </div>
            <p className="text-xs text-text-primary font-medium">{currentHardware.ram} GB</p>
          </div>
          <div className="rounded-lg bg-surface-2 border border-border-subtle p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <CircuitBoard className="w-3 h-3 text-text-muted" />
              <span className="text-[10px] text-text-muted uppercase tracking-wider">GPU</span>
            </div>
            <p className="text-xs text-text-primary font-medium truncate">{currentHardware.gpu}</p>
            <p className="text-[10px] text-text-faint">{currentHardware.vram} GB VRAM</p>
          </div>
          <div className="rounded-lg bg-surface-2 border border-border-subtle p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <HardDrive className="w-3 h-3 text-text-muted" />
              <span className="text-[10px] text-text-muted uppercase tracking-wider">Disk</span>
            </div>
            <p className="text-xs text-text-primary font-medium">{currentHardware.diskFree} GB free</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          {status !== 'disconnected' ? (
            <>
              <Button variant="outline" size="sm" onClick={handleDisconnect}>
                <Power className="w-3.5 h-3.5" /> Disconnect
              </Button>
              <Button variant="ghost" size="sm" onClick={handleRestart}>
                <RotateCcw className="w-3.5 h-3.5" /> Restart
              </Button>
            </>
          ) : (
            <p className="text-xs text-text-muted">Select a runtime option below to connect.</p>
          )}
        </div>
      </motion.div>

      {/* Runtime options */}
      <h3 className="text-sm font-medium text-text-primary mb-4">Available Runtimes</h3>
      <div className="grid sm:grid-cols-2 gap-4">
        {MOCK_RUNTIME_OPTIONS.map((option, i) => (
          <motion.div
            key={option.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={cn(
              'rounded-xl bg-surface-1 border p-5 transition-all duration-200',
              runtime?.id === option.id ? 'border-white/20' : 'border-border hover:border-border-strong',
            )}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-9 h-9 rounded-lg bg-surface-3 border border-border flex items-center justify-center">
                {option.type === 'local' ? <Monitor className="w-4 h-4 text-text-secondary" /> : <Cloud className="w-4 h-4 text-text-secondary" />}
              </div>
              {runtime?.id === option.id && <StatusBadge status="connected" />}
            </div>
            <h4 className="text-sm font-medium text-text-primary mb-1">{option.name}</h4>
            <p className="text-xs text-text-muted mb-4">{option.description}</p>
            {option.pricePerHour !== undefined && (
              <p className="text-xs text-text-secondary mb-3">${option.pricePerHour.toFixed(2)} / hour</p>
            )}
            <Button
              variant={runtime?.id === option.id ? 'ghost' : 'secondary'}
              size="sm"
              onClick={() => handleConnect(option.id)}
              disabled={runtime?.id === option.id || connecting}
              loading={connecting && status === 'connecting'}
            >
              {runtime?.id === option.id ? 'Connected' : 'Connect'}
            </Button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
