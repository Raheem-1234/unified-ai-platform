import { useState } from 'react';
import { motion } from 'framer-motion';
import { AudioLines, Play, Pause, Download, ChevronDown, Loader2, Volume2 } from 'lucide-react';
import { Button, Textarea, StatusBadge } from '@/components/ui';
import { services } from '@/lib/api';
import { useRuntimeStore } from '@/stores';
import { MOCK_MODELS } from '@/mocks/data';
import { AUDIO_VOICES, AUDIO_FORMATS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { Model, AudioInferenceResult } from '@/types';

const audioModels = MOCK_MODELS.filter((m) => m.task === 'audio');

export function AudioStudio() {
  const [selectedModel, setSelectedModel] = useState<Model>(audioModels[0]);
  const [text, setText] = useState('');
  const [voice, setVoice] = useState(AUDIO_VOICES[0].id);
  const [speed, setSpeed] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [format, setFormat] = useState<string>(AUDIO_FORMATS[0]);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<AudioInferenceResult | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState('');
  const runtimeStatus = useRuntimeStore((s) => s.status);

  const handleGenerate = async () => {
    if (!text.trim()) return;
    setGenerating(true);
    setError('');
    setResult(null);

    try {
      const job = await services.inference.createAudioInference({
        modelId: selectedModel.id,
        runtimeId: 'rt-local-001',
        text: text.trim(),
        voice,
        speed,
        pitch,
        format: format as 'mp3' | 'wav' | 'ogg',
      });

      if (job.result && 'audioUrl' in job.result) {
        setResult(job.result);
      }
    } catch {
      setError('Audio generation failed. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const togglePlayback = () => setIsPlaying(!isPlaying);

  return (
    <div className="h-full flex flex-col lg:flex-row">
      {/* Controls */}
      <div className="w-full lg:w-80 border-b lg:border-b-0 lg:border-r border-border bg-bg-secondary shrink-0 overflow-y-auto">
        <div className="p-5 space-y-5">
          {/* Model */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-secondary">Model</label>
            <div className="relative">
              <select
                value={selectedModel.id}
                onChange={(e) => setSelectedModel(audioModels.find((m) => m.id === e.target.value) ?? audioModels[0])}
                className="w-full appearance-none bg-surface-2 border border-border rounded-lg px-3 pr-8 py-2 text-sm text-text-primary cursor-pointer focus:outline-none focus:ring-1 focus:ring-accent"
              >
                {audioModels.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted pointer-events-none" />
            </div>
          </div>

          {/* Text */}
          <Textarea
            id="audio-text"
            label="Text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter the text you want to convert to speech..."
            rows={6}
          />

          {/* Voice */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-secondary">Voice</label>
            <div className="flex gap-1.5 flex-wrap">
              {AUDIO_VOICES.map((v) => (
                <button
                  key={v.id}
                  onClick={() => setVoice(v.id)}
                  className={cn(
                    'px-2.5 py-1 rounded-md text-xs transition-colors cursor-pointer',
                    voice === v.id
                      ? 'bg-white text-black font-medium'
                      : 'bg-surface-2 text-text-muted hover:text-text-secondary border border-border',
                  )}
                >
                  {v.name}
                </button>
              ))}
            </div>
          </div>

          {/* Speed */}
          <div className="space-y-1.5">
            <label className="text-xs text-text-secondary flex justify-between">
              Speed <span className="text-text-muted">{speed}x</span>
            </label>
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.1}
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-full accent-white"
            />
          </div>

          {/* Pitch */}
          <div className="space-y-1.5">
            <label className="text-xs text-text-secondary flex justify-between">
              Pitch <span className="text-text-muted">{pitch}x</span>
            </label>
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.1}
              value={pitch}
              onChange={(e) => setPitch(parseFloat(e.target.value))}
              className="w-full accent-white"
            />
          </div>

          {/* Format */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-secondary">Format</label>
            <div className="flex gap-1.5">
              {AUDIO_FORMATS.map((f) => (
                <button
                  key={f}
                  onClick={() => setFormat(f)}
                  className={cn(
                    'px-2.5 py-1 rounded-md text-xs transition-colors cursor-pointer uppercase',
                    format === f
                      ? 'bg-white text-black font-medium'
                      : 'bg-surface-2 text-text-muted hover:text-text-secondary border border-border',
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <Button
            onClick={handleGenerate}
            disabled={!text.trim() || generating}
            loading={generating}
            className="w-full"
            size="lg"
          >
            {generating ? 'Generating...' : 'Generate Audio'}
            {!generating && <Volume2 className="w-4 h-4" />}
          </Button>

          <div className="flex items-center justify-center">
            <StatusBadge status={runtimeStatus} />
          </div>
        </div>
      </div>

      {/* Output */}
      <div className="flex-1 flex items-center justify-center p-6">
        {generating ? (
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 text-text-muted animate-spin" />
            <p className="text-sm text-text-muted">Generating audio...</p>
          </div>
        ) : result ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md"
          >
            <div className="rounded-2xl bg-surface-1 border border-border p-6">
              {/* Waveform placeholder */}
              <div className="h-20 mb-6 flex items-center justify-center gap-0.5">
                {Array.from({ length: 40 }, (_, i) => (
                  <motion.div
                    key={i}
                    className="w-1 rounded-full bg-text-muted/40"
                    animate={isPlaying ? {
                      height: [8, Math.random() * 60 + 10, 8],
                    } : { height: Math.random() * 30 + 5 }}
                    transition={isPlaying ? {
                      duration: 0.5 + Math.random() * 0.3,
                      repeat: Infinity,
                      repeatType: 'reverse',
                    } : { duration: 0 }}
                  />
                ))}
              </div>

              {/* Controls */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={togglePlayback}
                    className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:bg-white/90 transition-colors cursor-pointer"
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                  </button>
                  <div>
                    <p className="text-xs text-text-primary font-medium">{result.duration}s</p>
                    <p className="text-[10px] text-text-muted">{result.format.toUpperCase()} · {result.sampleRate} Hz</p>
                  </div>
                </div>
                <button
                  className="p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-2 transition-colors cursor-pointer"
                  aria-label="Download audio"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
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
              <AudioLines className="w-7 h-7 text-text-muted" />
            </div>
            <h3 className="text-base font-medium text-text-primary mb-2">Audio Studio</h3>
            <p className="text-sm text-text-muted max-w-sm">
              Enter text and configure voice settings to generate audio with {selectedModel.name}.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
