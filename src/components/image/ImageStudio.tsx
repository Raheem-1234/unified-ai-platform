import { useState } from 'react';
import { motion } from 'framer-motion';
import { Image as ImageIcon, Loader2, Download, ChevronDown, Wand2 } from 'lucide-react';
import { Button, Textarea, StatusBadge } from '@/components/ui';
import { services } from '@/lib/api';
import { useRuntimeStore } from '@/stores';
import { MOCK_MODELS } from '@/mocks/data';
import { IMAGE_ASPECT_RATIOS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { Model, GeneratedImage } from '@/types';

const imageModels = MOCK_MODELS.filter((m) => m.task === 'image');

export function ImageStudio() {
  const [selectedModel, setSelectedModel] = useState<Model>(imageModels[0]);
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [aspectIdx, setAspectIdx] = useState(0);
  const [steps, setSteps] = useState(30);
  const [guidance, setGuidance] = useState(7.5);
  const [seed, setSeed] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<GeneratedImage | null>(null);
  const [error, setError] = useState('');
  const runtimeStatus = useRuntimeStore((s) => s.status);

  const selectedAspect = IMAGE_ASPECT_RATIOS[aspectIdx];

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setGenerating(true);
    setError('');
    setResult(null);
    setProgress(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress((p) => Math.min(p + Math.random() * 15, 90));
    }, 300);

    try {
      const job = await services.inference.createImageInference({
        modelId: selectedModel.id,
        runtimeId: 'rt-local-001',
        prompt: prompt.trim(),
        negativePrompt: negativePrompt || undefined,
        width: selectedAspect.width,
        height: selectedAspect.height,
        steps,
        guidanceScale: guidance,
        seed: seed ? parseInt(seed) : undefined,
      });
      clearInterval(progressInterval);
      setProgress(100);

      if (job.result && 'images' in job.result && job.result.images.length > 0) {
        setResult(job.result.images[0]);
      }
    } catch {
      setError('Generation failed. Please try again.');
    } finally {
      clearInterval(progressInterval);
      setGenerating(false);
    }
  };

  return (
    <div className="h-full flex flex-col lg:flex-row">
      {/* Left — Controls */}
      <div className="w-full lg:w-80 border-b lg:border-b-0 lg:border-r border-border bg-bg-secondary shrink-0 overflow-y-auto">
        <div className="p-5 space-y-5">
          {/* Model selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-secondary">Model</label>
            <div className="relative">
              <select
                value={selectedModel.id}
                onChange={(e) => setSelectedModel(imageModels.find((m) => m.id === e.target.value) ?? imageModels[0])}
                className="w-full appearance-none bg-surface-2 border border-border rounded-lg px-3 pr-8 py-2 text-sm text-text-primary cursor-pointer focus:outline-none focus:ring-1 focus:ring-accent"
              >
                {imageModels.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted pointer-events-none" />
            </div>
          </div>

          {/* Prompt */}
          <Textarea
            id="image-prompt"
            label="Prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="A cinematic landscape at golden hour..."
            rows={4}
          />

          {/* Negative prompt */}
          <Textarea
            id="neg-prompt"
            label="Negative prompt"
            value={negativePrompt}
            onChange={(e) => setNegativePrompt(e.target.value)}
            placeholder="blurry, low quality, watermark..."
            rows={2}
          />

          {/* Aspect ratio */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-secondary">Aspect ratio</label>
            <div className="flex gap-1.5 flex-wrap">
              {IMAGE_ASPECT_RATIOS.map((ar, i) => (
                <button
                  key={ar.label}
                  onClick={() => setAspectIdx(i)}
                  className={cn(
                    'px-2.5 py-1 rounded-md text-xs transition-colors cursor-pointer',
                    i === aspectIdx
                      ? 'bg-white text-black font-medium'
                      : 'bg-surface-2 text-text-muted hover:text-text-secondary border border-border',
                  )}
                >
                  {ar.label}
                </button>
              ))}
            </div>
          </div>

          {/* Advanced settings */}
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-1.5 text-xs text-text-muted hover:text-text-secondary transition-colors cursor-pointer"
          >
            <ChevronDown className={cn('w-3.5 h-3.5 transition-transform', showAdvanced && 'rotate-180')} />
            Advanced settings
          </button>

          {showAdvanced && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <label className="text-xs text-text-secondary flex justify-between">
                  Steps <span className="text-text-muted">{steps}</span>
                </label>
                <input
                  type="range"
                  min={10}
                  max={50}
                  value={steps}
                  onChange={(e) => setSteps(parseInt(e.target.value))}
                  className="w-full accent-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-text-secondary flex justify-between">
                  Guidance <span className="text-text-muted">{guidance}</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={20}
                  step={0.5}
                  value={guidance}
                  onChange={(e) => setGuidance(parseFloat(e.target.value))}
                  className="w-full accent-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-text-secondary">Seed (optional)</label>
                <input
                  type="number"
                  value={seed}
                  onChange={(e) => setSeed(e.target.value)}
                  placeholder="Random"
                  className="w-full h-9 px-3 text-sm rounded-lg bg-surface-2 border border-border text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>
            </motion.div>
          )}

          {/* Generate button */}
          <Button
            onClick={handleGenerate}
            disabled={!prompt.trim() || generating}
            loading={generating}
            className="w-full"
            size="lg"
          >
            {generating ? 'Generating...' : 'Generate'}
            {!generating && <Wand2 className="w-4 h-4" />}
          </Button>

          {/* Runtime status */}
          <div className="flex items-center justify-center">
            <StatusBadge status={runtimeStatus} />
          </div>
        </div>
      </div>

      {/* Right — Preview */}
      <div className="flex-1 flex items-center justify-center p-6 overflow-y-auto">
        {generating ? (
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 text-text-muted animate-spin" />
            <div className="w-48">
              <div className="h-1 bg-surface-3 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-white rounded-full"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <p className="text-xs text-text-muted text-center mt-2">{Math.round(progress)}%</p>
            </div>
          </div>
        ) : result ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative group"
          >
            <img
              src={result.url}
              alt={result.prompt}
              className="max-w-full max-h-[70vh] rounded-xl border border-border shadow-card"
              loading="lazy"
            />
            <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
              <a
                href={result.url}
                download
                className="p-2 rounded-lg bg-black/60 backdrop-blur-sm text-white hover:bg-black/80 transition-colors"
                aria-label="Download image"
              >
                <Download className="w-4 h-4" />
              </a>
            </div>
          </motion.div>
        ) : error ? (
          <div className="text-center">
            <p className="text-sm text-red-400 mb-3">{error}</p>
            <Button variant="outline" size="sm" onClick={() => setError('')}>Dismiss</Button>
          </div>
        ) : (
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-surface-2 border border-border flex items-center justify-center mx-auto mb-5">
              <ImageIcon className="w-7 h-7 text-text-muted" />
            </div>
            <h3 className="text-base font-medium text-text-primary mb-2">Image Studio</h3>
            <p className="text-sm text-text-muted max-w-sm">
              Write a prompt and configure settings to generate an image with {selectedModel.name}.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
