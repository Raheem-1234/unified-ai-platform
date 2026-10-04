// ============================================
// Domain Types — Inference
// ============================================

export type InferenceStatus =
  | 'queued'
  | 'starting'
  | 'loading'
  | 'running'
  | 'streaming'
  | 'completed'
  | 'failed'
  | 'cancelled';

export type InferenceType = 'chat' | 'image' | 'audio';

// ---- Chat Inference ----

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  timestamp: string;
  isStreaming?: boolean;
}

export interface ChatInferenceRequest {
  modelId: string;
  runtimeId: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  systemPrompt?: string;
  stream?: boolean;
}

export interface ChatInferenceResult {
  message: ChatMessage;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  finishReason: 'stop' | 'length' | 'error';
}

// ---- Image Inference ----

export interface ImageInferenceRequest {
  modelId: string;
  runtimeId: string;
  prompt: string;
  negativePrompt?: string;
  width?: number;
  height?: number;
  steps?: number;
  guidanceScale?: number;
  seed?: number;
  numImages?: number;
}

export interface ImageInferenceResult {
  images: GeneratedImage[];
  seed: number;
  steps: number;
}

export interface GeneratedImage {
  id: string;
  url: string;
  width: number;
  height: number;
  prompt: string;
}

// ---- Audio Inference ----

export interface AudioInferenceRequest {
  modelId: string;
  runtimeId: string;
  text: string;
  voice?: string;
  speed?: number;
  pitch?: number;
  format?: 'mp3' | 'wav' | 'ogg';
}

export interface AudioInferenceResult {
  audioUrl: string;
  duration: number;
  format: string;
  sampleRate: number;
}

// ---- Generic Inference Job ----

export interface InferenceJob {
  id: string;
  type: InferenceType;
  modelId: string;
  runtimeId: string;
  status: InferenceStatus;
  progress: number; // 0-100
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  result?: ChatInferenceResult | ImageInferenceResult | AudioInferenceResult;
  error?: string;
}
