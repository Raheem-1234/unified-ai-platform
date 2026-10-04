import type { Model, ModelProvider, ModelSearchParams, ModelTask } from '@/types';
import type { IModelService } from './services';
import { apiClient } from './client';

interface ApiModel {
  id: string;
  name: string;
  slug: string;
  provider: string;
  category: string;
  description: string | null;
  model_identifier: string;
  version: string;
  capabilities: Record<string, unknown>;
  hardware_requirements: Record<string, unknown>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

const numberFrom = (value: unknown, fallback = 0) => typeof value === 'number' ? value : fallback;

function toTask(category: string): ModelTask {
  const value = category.toLowerCase();
  return value === 'image' || value === 'audio' ? value : 'text';
}

function toProvider(provider: string): ModelProvider {
  const value = provider.toLowerCase().replace(/\s+/g, '');
  return value === 'huggingface' || value === 'openai' || value === 'anthropic' || value === 'stability'
    ? value
    : 'custom';
}

function toModel(item: ApiModel): Model {
  const capabilities = item.capabilities;
  const requirements = item.hardware_requirements;
  const description = item.description ?? 'No description provided.';
  return {
    id: item.id,
    name: item.name,
    provider: toProvider(item.provider),
    task: toTask(item.category),
    description,
    shortDescription: description.length > 90 ? `${description.slice(0, 87)}…` : description,
    tags: [item.category.toLowerCase(), item.provider],
    capabilities: {
      streaming: capabilities.streaming === true,
      batchProcessing: capabilities.batch_processing === true,
      finetuning: capabilities.finetuning === true,
      quantization: capabilities.quantization === true,
      contextWindow: numberFrom(capabilities.context_window) || undefined,
      maxOutputTokens: numberFrom(capabilities.max_output_tokens) || undefined,
    },
    requirements: {
      minVram: numberFrom(requirements.min_vram_gb),
      minRam: numberFrom(requirements.min_ram_gb),
      recommendedVram: numberFrom(requirements.recommended_vram_gb, numberFrom(requirements.min_vram_gb)),
      recommendedRam: numberFrom(requirements.recommended_ram_gb, numberFrom(requirements.min_ram_gb)),
      diskSpace: numberFrom(requirements.disk_space_gb),
    },
    supportedRuntimes: ['local', 'managed'],
    parameterSize: typeof capabilities.parameter_size === 'string' ? capabilities.parameter_size : item.model_identifier,
    status: item.is_active ? 'available' : 'deprecated',
    version: item.version,
    license: typeof capabilities.license === 'string' ? capabilities.license : 'Not specified',
    updatedAt: item.updated_at,
  };
}

export class ApiModelService implements IModelService {
  private async all() {
    return (await apiClient.request<ApiModel[]>('/models')).map(toModel);
  }

  async listModels(params?: ModelSearchParams) {
    let models = await this.all();
    if (params?.task) models = models.filter((model) => model.task === params.task);
    if (params?.provider) models = models.filter((model) => model.provider === params.provider);
    if (params?.query) {
      const query = params.query.toLowerCase();
      models = models.filter((model) => [model.name, model.description, ...model.tags]
        .some((value) => value.toLowerCase().includes(query)));
    }
    return models;
  }

  async getModel(id: string) {
    return toModel(await apiClient.request<ApiModel>(`/models/${id}`));
  }

  async searchModels(query: string) { return this.listModels({ query }); }
  async getRecommendedModels(task?: ModelTask) { return (await this.listModels({ task })).slice(0, 3); }
  async getModelsByTask(task: ModelTask) { return this.listModels({ task }); }
}
