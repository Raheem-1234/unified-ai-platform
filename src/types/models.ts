// ============================================
// Domain Types — Models
// ============================================

import type { RuntimeType } from './runtime';

export type { RuntimeType };

export type ModelTask = 'text' | 'image' | 'audio';

export type ModelStatus = 'available' | 'loading' | 'loaded' | 'error' | 'deprecated';

export type ModelProvider = 'huggingface' | 'openai' | 'anthropic' | 'stability' | 'custom';

export interface ModelCapability {
  streaming: boolean;
  batchProcessing: boolean;
  finetuning: boolean;
  quantization: boolean;
  contextWindow?: number;
  maxOutputTokens?: number;
  maxResolution?: string;
  supportedFormats?: string[];
}

export interface ModelRequirements {
  minVram: number; // in GB
  minRam: number;  // in GB
  recommendedVram: number;
  recommendedRam: number;
  diskSpace: number; // in GB
}

export interface Model {
  id: string;
  name: string;
  provider: ModelProvider;
  task: ModelTask;
  description: string;
  shortDescription: string;
  tags: string[];
  capabilities: ModelCapability;
  requirements: ModelRequirements;
  supportedRuntimes: RuntimeType[];
  parameterSize: string; // e.g., "7B", "13B", "70B"
  status: ModelStatus;
  version: string;
  license: string;
  updatedAt: string;
  downloads?: number;
  rating?: number;
}

export interface ModelSearchParams {
  query?: string;
  task?: ModelTask;
  provider?: ModelProvider;
  runtimeCompatible?: RuntimeType;
  sortBy?: 'name' | 'downloads' | 'rating' | 'parameterSize' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}
