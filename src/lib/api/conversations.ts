import type {
  Conversation,
  ConversationCreateInput,
  ConversationMessage,
  ConversationMessageCreateInput,
  ConversationUpdateInput,
  ModelHistoryEntry,
} from '@/types';
import type { IConversationService } from './services';
import { apiClient } from './client';

interface ApiConversation {
  id: string;
  title: string | null;
  model_id: string | null;
  runtime_type: 'LOCAL' | 'MANAGED' | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

interface ApiMessage {
  id: string;
  conversation_id: string;
  role: ConversationMessage['role'];
  content: string;
  model_id: string | null;
  runtime_id: string | null;
  runtime_type: 'LOCAL' | 'MANAGED' | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

interface ApiHistory {
  model_id: string;
  last_used_at: string;
  usage_count: number;
  last_runtime_type: 'LOCAL' | 'MANAGED' | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

const toConversation = (item: ApiConversation): Conversation => ({
  id: item.id, title: item.title, modelId: item.model_id, runtimeType: item.runtime_type,
  metadata: item.metadata, createdAt: item.created_at, updatedAt: item.updated_at,
});

const toMessage = (item: ApiMessage): ConversationMessage => ({
  id: item.id, conversationId: item.conversation_id, role: item.role, content: item.content,
  modelId: item.model_id, runtimeId: item.runtime_id, runtimeType: item.runtime_type,
  metadata: item.metadata, createdAt: item.created_at, updatedAt: item.updated_at,
});

const toConversationInput = (input: ConversationCreateInput | ConversationUpdateInput) => ({
  title: input.title,
  model_id: input.modelId,
  runtime_type: input.runtimeType,
  metadata: input.metadata,
});

export class ApiConversationService implements IConversationService {
  async listConversations() {
    const response = await apiClient.request<{ items: ApiConversation[] }>('/conversations');
    return response.items.map(toConversation);
  }

  async getConversation(id: string) {
    return toConversation(await apiClient.request<ApiConversation>(`/conversations/${id}`));
  }

  async createConversation(input: ConversationCreateInput = {}) {
    return toConversation(await apiClient.request<ApiConversation>('/conversations', {
      method: 'POST', body: JSON.stringify(toConversationInput(input)),
    }));
  }

  async updateConversation(id: string, input: ConversationUpdateInput) {
    return toConversation(await apiClient.request<ApiConversation>(`/conversations/${id}`, {
      method: 'PATCH', body: JSON.stringify(toConversationInput(input)),
    }));
  }

  async deleteConversation(id: string) {
    await apiClient.request<void>(`/conversations/${id}`, { method: 'DELETE' });
  }

  async listMessages(conversationId: string) {
    const response = await apiClient.request<{ items: ApiMessage[] }>(`/conversations/${conversationId}/messages`);
    return response.items.map(toMessage);
  }

  async createMessage(conversationId: string, input: ConversationMessageCreateInput) {
    return toMessage(await apiClient.request<ApiMessage>(`/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({
        role: input.role, content: input.content, model_id: input.modelId,
        runtime_id: input.runtimeId, metadata: input.metadata,
      }),
    }));
  }

  async getModelHistory(): Promise<ModelHistoryEntry[]> {
    const response = await apiClient.request<{ items: ApiHistory[] }>('/conversations/model-history');
    return response.items.map((item) => ({
      modelId: item.model_id, lastUsedAt: item.last_used_at, usageCount: item.usage_count,
      lastRuntimeType: item.last_runtime_type, metadata: item.metadata,
      createdAt: item.created_at, updatedAt: item.updated_at,
    }));
  }
}
