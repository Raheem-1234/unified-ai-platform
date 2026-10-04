// ============================================
// Domain Types — Persistent Conversations
// ============================================

export type ConversationRuntimeType = 'LOCAL' | 'MANAGED';
export type ConversationMessageRole = 'system' | 'user' | 'assistant' | 'tool';

export interface Conversation {
  id: string;
  title: string | null;
  modelId: string | null;
  runtimeType: ConversationRuntimeType | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationMessage {
  id: string;
  conversationId: string;
  role: ConversationMessageRole;
  content: string;
  modelId: string | null;
  runtimeId: string | null;
  runtimeType: ConversationRuntimeType | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationCreateInput {
  title?: string;
  modelId?: string;
  runtimeType?: ConversationRuntimeType;
  metadata?: Record<string, unknown>;
}

export interface ConversationUpdateInput extends ConversationCreateInput {}

export interface ConversationMessageCreateInput {
  role: ConversationMessageRole;
  content: string;
  modelId?: string;
  runtimeId?: string;
  metadata?: Record<string, unknown>;
}

export interface ModelHistoryEntry {
  modelId: string;
  lastUsedAt: string;
  usageCount: number;
  lastRuntimeType: ConversationRuntimeType | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}
