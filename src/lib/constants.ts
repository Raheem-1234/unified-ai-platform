// ============================================
// Constants — Navigation, categories, statuses
// ============================================

import type { ModelTask, RuntimeType, ManagedTier, PlanTier } from '@/types';

// ---- Navigation ----

export const NAV_ITEMS = [
  { label: 'Products', href: '/#capabilities', hasDropdown: true },
  { label: 'Models', href: '/#models', hasDropdown: false },
  { label: 'Compute', href: '/#runtime', hasDropdown: false },
  { label: 'Pricing', href: '/#pricing', hasDropdown: false },
  { label: 'Docs', href: '/docs', hasDropdown: false },
  { label: 'Company', href: '/#company', hasDropdown: false },
] as const;

export const LANDING_FEATURE_STRIP = [
  {
    title: 'Multiple Models',
    description: 'Access leading open models for text, image, and audio.',
    icon: 'Box',
  },
  {
    title: 'Flexible Compute',
    description: 'Run locally or use managed GPU infrastructure.',
    icon: 'Layers',
  },
  {
    title: 'Build & Integrate',
    description: 'Create workflows and integrate into your apps.',
    icon: 'SlidersHorizontal',
  },
  {
    title: 'Secure & Reliable',
    description: 'Your data, your control. Built for creators and developers.',
    icon: 'Lock',
  },
] as const;

export const LANDING_ECOSYSTEM = [
  'Vercel',
  'Hugging Face',
  'Replicate',
  'Cloudflare',
  'Supabase',
  'Sentry',
] as const;

export const SIDEBAR_ITEMS = [
  { label: 'Studio', href: '/app/studio', icon: 'Sparkles' },
  { label: 'Models', href: '/app/models', icon: 'Box' },
  { label: 'Runtime', href: '/app/runtime', icon: 'Cpu' },
  { label: 'Projects', href: '/app/projects', icon: 'FolderOpen' },
  { label: 'Builder', href: '/app/builder', icon: 'Workflow' },
  { label: 'Usage', href: '/app/usage', icon: 'BarChart3' },
  { label: 'Billing', href: '/app/billing', icon: 'CreditCard' },
  { label: 'Settings', href: '/app/settings', icon: 'Settings' },
] as const;

// ---- Model Categories ----

export const MODEL_TASKS: { value: ModelTask; label: string; description: string; icon: string }[] = [
  { value: 'text', label: 'Chat', description: 'Text generation and conversational AI', icon: 'MessageSquare' },
  { value: 'image', label: 'Image', description: 'Visual content generation', icon: 'Image' },
  { value: 'audio', label: 'Audio', description: 'Speech synthesis and audio generation', icon: 'AudioLines' },
];

// ---- Runtime Types ----

export const RUNTIME_TYPES: { value: RuntimeType; label: string; description: string }[] = [
  { value: 'local', label: 'Local AI', description: 'Run models on your own computer' },
  { value: 'managed', label: 'Managed AI', description: 'Run models using managed compute' },
];

// ---- Managed Tiers ----

export const MANAGED_TIERS: { value: ManagedTier; label: string; gpu: string; vram: string; pricePerHour: number }[] = [
  { value: 'standard', label: 'Standard', gpu: 'NVIDIA T4', vram: '16 GB', pricePerHour: 0.50 },
  { value: 'performance', label: 'Performance', gpu: 'NVIDIA A10G', vram: '24 GB', pricePerHour: 1.20 },
  { value: 'high_performance', label: 'High Performance', gpu: 'NVIDIA A100', vram: '80 GB', pricePerHour: 3.80 },
];

// ---- Plan Tiers ----

export const PLAN_TIERS: PlanTier[] = ['free', 'pro', 'performance', 'enterprise'];

// ---- Status Labels ----

export const RUNTIME_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  disconnected: { label: 'Disconnected', color: 'text-zinc-500' },
  connecting: { label: 'Connecting', color: 'text-amber-400' },
  connected: { label: 'Connected', color: 'text-emerald-400' },
  starting: { label: 'Starting', color: 'text-amber-400' },
  loading_model: { label: 'Loading model', color: 'text-blue-400' },
  ready: { label: 'Ready', color: 'text-emerald-400' },
  busy: { label: 'Busy', color: 'text-amber-400' },
  stopping: { label: 'Stopping', color: 'text-amber-400' },
  error: { label: 'Error', color: 'text-red-400' },
};

export const INFERENCE_STATUS_LABELS: Record<string, string> = {
  queued: 'Queued',
  starting: 'Starting',
  loading: 'Loading',
  running: 'Running',
  streaming: 'Streaming',
  completed: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

// ---- Image Generation Defaults ----

export const IMAGE_ASPECT_RATIOS = [
  { label: '1:1', width: 512, height: 512 },
  { label: '3:2', width: 768, height: 512 },
  { label: '2:3', width: 512, height: 768 },
  { label: '16:9', width: 896, height: 512 },
  { label: '9:16', width: 512, height: 896 },
  { label: '4:3', width: 680, height: 512 },
];

// ---- Audio Generation ----

export const AUDIO_VOICES = [
  { id: 'alloy', name: 'Alloy' },
  { id: 'nova', name: 'Nova' },
  { id: 'echo', name: 'Echo' },
  { id: 'shimmer', name: 'Shimmer' },
  { id: 'onyx', name: 'Onyx' },
];

export const AUDIO_FORMATS = ['mp3', 'wav', 'ogg'] as const;
