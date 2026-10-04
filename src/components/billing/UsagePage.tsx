import { motion } from 'framer-motion';
import { MessageSquare, Image, AudioLines, Cpu } from 'lucide-react';
import { MOCK_USAGE, MOCK_USAGE_HISTORY } from '@/mocks/data';
import { formatNumber } from '@/lib/utils';

function UsageBar({ used, limit, label }: { used: number; limit: number; label: string }) {
  const pct = limit > 0 ? Math.min((used / limit) * 100, 100) : 0;
  const isUnlimited = limit < 0;
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs text-text-secondary">{label}</span>
        <span className="text-xs text-text-muted">
          {formatNumber(used)} / {isUnlimited ? '∞' : formatNumber(limit)}
        </span>
      </div>
      <div className="h-1.5 bg-surface-3 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-white/60 to-white/30"
          initial={{ width: 0 }}
          animate={{ width: `${isUnlimited ? 0 : pct}%` }}
          transition={{ duration: 0.6, delay: 0.2 }}
        />
      </div>
    </div>
  );
}

export function UsagePage() {
  const usage = MOCK_USAGE;

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-text-primary mb-2">Usage</h1>
        <p className="text-sm text-text-muted">Track your AI generation and compute usage this billing period.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Inferences', value: usage.inferenceCount, icon: MessageSquare },
          { label: 'Images', value: usage.imageGenerations, icon: Image },
          { label: 'Audio', value: usage.audioGenerations, icon: AudioLines },
          { label: 'Compute hours', value: usage.computeHoursUsed, icon: Cpu },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-xl bg-surface-1 border border-border p-5"
          >
            <div className="flex items-center gap-2 mb-3">
              <stat.icon className="w-4 h-4 text-text-muted" />
              <span className="text-xs text-text-muted">{stat.label}</span>
            </div>
            <p className="text-2xl font-semibold text-text-primary">{formatNumber(stat.value)}</p>
          </motion.div>
        ))}
      </div>

      <div className="rounded-2xl bg-surface-1 border border-border p-6 mb-8">
        <h3 className="text-sm font-medium text-text-primary mb-5">Limits</h3>
        <div className="space-y-4">
          <UsageBar used={usage.inferenceCount} limit={usage.inferenceLimit} label="Text inference" />
          <UsageBar used={usage.imageGenerations} limit={usage.imageLimit} label="Image generations" />
          <UsageBar used={usage.audioGenerations} limit={usage.audioLimit} label="Audio generations" />
          <UsageBar used={usage.computeHoursUsed} limit={usage.computeHoursLimit} label="Compute hours" />
          <UsageBar used={usage.storageUsedGb} limit={usage.storageLimitGb} label="Storage (GB)" />
        </div>
      </div>

      <div className="rounded-2xl bg-surface-1 border border-border p-6">
        <h3 className="text-sm font-medium text-text-primary mb-5">Daily activity (last 30 days)</h3>
        <div className="flex items-end gap-1 h-32">
          {MOCK_USAGE_HISTORY.slice(0, 30).map((day, i) => {
            const total = day.inferences + day.images + day.audio;
            const maxH = 100;
            const h = Math.max((total / 15) * maxH, 4);
            return (
              <motion.div
                key={i}
                initial={{ height: 0 }}
                animate={{ height: `${h}%` }}
                transition={{ delay: i * 0.02, duration: 0.4 }}
                className="flex-1 bg-white/10 hover:bg-white/20 rounded-t transition-colors cursor-default"
                title={`${day.date.split('T')[0]}: ${total} generations`}
              />
            );
          })}
        </div>
        <p className="text-[10px] text-text-faint mt-2 text-center">Mock usage data</p>
      </div>
    </div>
  );
}
