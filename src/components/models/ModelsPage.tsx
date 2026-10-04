import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Box, ArrowRight, Star, Download, Filter } from 'lucide-react';
import { StatusBadge } from '@/components/ui';
import { MOCK_MODELS } from '@/mocks/data';
import { MODEL_TASKS } from '@/lib/constants';
import { cn, formatNumber } from '@/lib/utils';
import type { ModelTask } from '@/types';

export function ModelsPage() {
  const [search, setSearch] = useState('');
  const [taskFilter, setTaskFilter] = useState<ModelTask | 'all'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'downloads' | 'rating'>('downloads');

  const filtered = useMemo(() => {
    let models = [...MOCK_MODELS];
    if (taskFilter !== 'all') models = models.filter((m) => m.task === taskFilter);
    if (search) {
      const q = search.toLowerCase();
      models = models.filter((m) =>
        m.name.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }
    models.sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'downloads') return (b.downloads ?? 0) - (a.downloads ?? 0);
      return (b.rating ?? 0) - (a.rating ?? 0);
    });
    return models;
  }, [search, taskFilter, sortBy]);

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-text-primary mb-2">Models</h1>
        <p className="text-sm text-text-muted">Browse and discover AI models across all modalities.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search models..."
            className="w-full h-9 pl-9 pr-3 text-sm rounded-lg bg-surface-1 border border-border text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent"
          />
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => setTaskFilter('all')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer',
              taskFilter === 'all' ? 'bg-white text-black font-medium' : 'bg-surface-1 text-text-muted border border-border hover:text-text-secondary',
            )}
          >
            All
          </button>
          {MODEL_TASKS.map((t) => (
            <button
              key={t.value}
              onClick={() => setTaskFilter(t.value)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer',
                taskFilter === t.value ? 'bg-white text-black font-medium' : 'bg-surface-1 text-text-muted border border-border hover:text-text-secondary',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="relative">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="appearance-none h-9 pl-3 pr-8 text-xs rounded-lg bg-surface-1 border border-border text-text-secondary cursor-pointer focus:outline-none"
          >
            <option value="downloads">Most downloads</option>
            <option value="rating">Highest rated</option>
            <option value="name">Name</option>
          </select>
          <Filter className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-text-muted pointer-events-none" />
        </div>
      </div>

      {/* Models grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((model, i) => (
          <motion.div
            key={model.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <Link
              to={`/app/models/${model.id}`}
              className="group block rounded-xl bg-surface-1 border border-border p-5 hover:border-border-strong hover:bg-surface-2 transition-all duration-200"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-9 h-9 rounded-lg bg-surface-3 border border-border flex items-center justify-center">
                  <Box className="w-4 h-4 text-text-secondary" />
                </div>
                <StatusBadge status={model.status} />
              </div>
              <h3 className="text-sm font-semibold text-text-primary mb-1 group-hover:text-white transition-colors">
                {model.name}
              </h3>
              <p className="text-xs text-text-muted mb-3 line-clamp-2">{model.shortDescription}</p>
              <div className="flex items-center gap-3 text-[10px] text-text-faint">
                <span className="uppercase">{model.task}</span>
                <span>·</span>
                <span>{model.parameterSize}</span>
                {model.rating && (
                  <>
                    <span>·</span>
                    <span className="flex items-center gap-0.5"><Star className="w-2.5 h-2.5" /> {model.rating}</span>
                  </>
                )}
                {model.downloads && (
                  <>
                    <span>·</span>
                    <span className="flex items-center gap-0.5"><Download className="w-2.5 h-2.5" /> {formatNumber(model.downloads)}</span>
                  </>
                )}
              </div>
              <div className="flex gap-1 mt-3">
                {model.supportedRuntimes.map((r) => (
                  <span key={r} className="px-1.5 py-0.5 rounded text-[10px] bg-surface-3 text-text-muted capitalize">{r}</span>
                ))}
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20">
          <p className="text-sm text-text-muted">No models found matching your criteria.</p>
        </div>
      )}
    </div>
  );
}

// ---- Model Detail Page ----

export function ModelDetailPage({ modelId }: { modelId: string }) {
  const model = MOCK_MODELS.find((m) => m.id === modelId);

  if (!model) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-text-muted">Model not found.</p>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-surface-2 border border-border flex items-center justify-center">
                <Box className="w-5 h-5 text-text-secondary" />
              </div>
              <div>
                <h1 className="text-2xl font-semibold text-text-primary">{model.name}</h1>
                <p className="text-xs text-text-muted capitalize">{model.provider} · {model.task} · {model.parameterSize}</p>
              </div>
            </div>
          </div>
          <Link
            to={`/app/studio/${model.task === 'text' ? 'chat' : model.task}`}
            className="inline-flex items-center gap-2 h-9 px-4 text-sm font-medium rounded-lg bg-white text-black hover:bg-white/90 transition-colors"
          >
            Try model <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Description */}
        <div className="rounded-xl bg-surface-1 border border-border p-6 mb-6">
          <h3 className="text-sm font-medium text-text-primary mb-2">Description</h3>
          <p className="text-sm text-text-secondary leading-relaxed">{model.description}</p>
        </div>

        {/* Details grid */}
        <div className="grid sm:grid-cols-2 gap-4">
          {/* Capabilities */}
          <div className="rounded-xl bg-surface-1 border border-border p-6">
            <h3 className="text-sm font-medium text-text-primary mb-4">Capabilities</h3>
            <div className="space-y-2.5 text-xs">
              {model.capabilities.streaming !== undefined && (
                <div className="flex justify-between"><span className="text-text-muted">Streaming</span><span className="text-text-secondary">{model.capabilities.streaming ? 'Yes' : 'No'}</span></div>
              )}
              {model.capabilities.contextWindow && (
                <div className="flex justify-between"><span className="text-text-muted">Context window</span><span className="text-text-secondary">{formatNumber(model.capabilities.contextWindow)} tokens</span></div>
              )}
              {model.capabilities.maxOutputTokens && (
                <div className="flex justify-between"><span className="text-text-muted">Max output</span><span className="text-text-secondary">{formatNumber(model.capabilities.maxOutputTokens)} tokens</span></div>
              )}
              {model.capabilities.maxResolution && (
                <div className="flex justify-between"><span className="text-text-muted">Max resolution</span><span className="text-text-secondary">{model.capabilities.maxResolution}</span></div>
              )}
              <div className="flex justify-between"><span className="text-text-muted">Quantization</span><span className="text-text-secondary">{model.capabilities.quantization ? 'Supported' : 'N/A'}</span></div>
            </div>
          </div>

          {/* Requirements */}
          <div className="rounded-xl bg-surface-1 border border-border p-6">
            <h3 className="text-sm font-medium text-text-primary mb-4">Requirements</h3>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between"><span className="text-text-muted">Min VRAM</span><span className="text-text-secondary">{model.requirements.minVram} GB</span></div>
              <div className="flex justify-between"><span className="text-text-muted">Recommended VRAM</span><span className="text-text-secondary">{model.requirements.recommendedVram} GB</span></div>
              <div className="flex justify-between"><span className="text-text-muted">Min RAM</span><span className="text-text-secondary">{model.requirements.minRam} GB</span></div>
              <div className="flex justify-between"><span className="text-text-muted">Disk space</span><span className="text-text-secondary">{model.requirements.diskSpace} GB</span></div>
            </div>
          </div>

          {/* Supported runtimes */}
          <div className="rounded-xl bg-surface-1 border border-border p-6">
            <h3 className="text-sm font-medium text-text-primary mb-4">Supported Runtimes</h3>
            <div className="flex gap-2">
              {model.supportedRuntimes.map((r) => (
                <span key={r} className="px-3 py-1.5 rounded-lg text-xs bg-surface-3 border border-border text-text-secondary capitalize">{r}</span>
              ))}
            </div>
          </div>

          {/* Meta */}
          <div className="rounded-xl bg-surface-1 border border-border p-6">
            <h3 className="text-sm font-medium text-text-primary mb-4">Information</h3>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between"><span className="text-text-muted">Version</span><span className="text-text-secondary">{model.version}</span></div>
              <div className="flex justify-between"><span className="text-text-muted">License</span><span className="text-text-secondary">{model.license}</span></div>
              <div className="flex justify-between"><span className="text-text-muted">Downloads</span><span className="text-text-secondary">{model.downloads ? formatNumber(model.downloads) : 'N/A'}</span></div>
              <div className="flex justify-between"><span className="text-text-muted">Rating</span><span className="text-text-secondary">{model.rating ?? 'N/A'}</span></div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
