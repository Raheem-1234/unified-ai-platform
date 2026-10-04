import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: string;
  label?: string;
  className?: string;
  children?: ReactNode;
}

const statusColorMap: Record<string, string> = {
  disconnected: 'bg-zinc-500/20 text-zinc-400',
  connecting: 'bg-amber-500/20 text-amber-400',
  connected: 'bg-emerald-500/20 text-emerald-400',
  starting: 'bg-amber-500/20 text-amber-400',
  loading_model: 'bg-blue-500/20 text-blue-400',
  ready: 'bg-emerald-500/20 text-emerald-400',
  busy: 'bg-amber-500/20 text-amber-400',
  stopping: 'bg-amber-500/20 text-amber-400',
  error: 'bg-red-500/20 text-red-400',
  available: 'bg-emerald-500/20 text-emerald-400',
  active: 'bg-emerald-500/20 text-emerald-400',
  completed: 'bg-emerald-500/20 text-emerald-400',
  running: 'bg-blue-500/20 text-blue-400',
  streaming: 'bg-blue-500/20 text-blue-400',
  queued: 'bg-zinc-500/20 text-zinc-400',
  failed: 'bg-red-500/20 text-red-400',
  cancelled: 'bg-zinc-500/20 text-zinc-400',
  loading: 'bg-blue-500/20 text-blue-400',
  deprecated: 'bg-zinc-500/20 text-zinc-400',
};

const pulsableStatuses = new Set([
  'connecting', 'starting', 'loading_model', 'running', 'streaming', 'busy',
]);

export function StatusBadge({ status, label, className, children }: StatusBadgeProps) {
  const colors = statusColorMap[status] ?? 'bg-zinc-500/20 text-zinc-400';
  const displayLabel = label ?? status.replace(/_/g, ' ');
  const shouldPulse = pulsableStatuses.has(status);

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium capitalize',
        colors,
        className,
      )}
    >
      <span
        className={cn(
          'w-1.5 h-1.5 rounded-full bg-current',
          shouldPulse && 'animate-pulse-dot',
        )}
        aria-hidden="true"
      />
      {children ?? displayLabel}
    </span>
  );
}
