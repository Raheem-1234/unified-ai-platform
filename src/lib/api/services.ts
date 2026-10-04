// ============================================
// Service Interfaces — Backend Abstraction
// ============================================
// These interfaces define the contract between UI and backend.
// Implementations can be swapped from Mock → Real without UI changes.

import type {
  User,
  AuthSession,
  SignInCredentials,
  SignUpCredentials,
  Model,
  ModelSearchParams,
  RuntimeConnection,
  RuntimeOption,
  CompatibilityResult,
  InferenceJob,
  ChatInferenceRequest,
  ImageInferenceRequest,
  AudioInferenceRequest,
  Project,
  CreateProjectInput,
  Subscription,
  UsageMetrics,
  UsageRecord,
  Plan,
  BillingHistory,
  ModelTask,
  Conversation,
  ConversationCreateInput,
  ConversationUpdateInput,
  ConversationMessage,
  ConversationMessageCreateInput,
  ModelHistoryEntry,
} from '@/types';

// ---- Auth Service ----

export interface IAuthService {
  getCurrentUser(): Promise<User | null>;
  signIn(credentials: SignInCredentials): Promise<AuthSession>;
  signUp(credentials: SignUpCredentials): Promise<AuthSession>;
  signOut(): Promise<void>;
}

// ---- Conversation Service ----

export interface IConversationService {
  listConversations(): Promise<Conversation[]>;
  getConversation(id: string): Promise<Conversation>;
  createConversation(input?: ConversationCreateInput): Promise<Conversation>;
  updateConversation(id: string, input: ConversationUpdateInput): Promise<Conversation>;
  deleteConversation(id: string): Promise<void>;
  listMessages(conversationId: string): Promise<ConversationMessage[]>;
  createMessage(conversationId: string, input: ConversationMessageCreateInput): Promise<ConversationMessage>;
  getModelHistory(): Promise<ModelHistoryEntry[]>;
}

// ---- Model Service ----

export interface IModelService {
  listModels(params?: ModelSearchParams): Promise<Model[]>;
  getModel(id: string): Promise<Model>;
  searchModels(query: string): Promise<Model[]>;
  getRecommendedModels(task?: ModelTask): Promise<Model[]>;
  getModelsByTask(task: ModelTask): Promise<Model[]>;
}

// ---- Runtime Service ----

export interface IRuntimeService {
  getCurrentRuntime(): Promise<RuntimeConnection | null>;
  listRuntimeOptions(): Promise<RuntimeOption[]>;
  connectRuntime(optionId: string): Promise<RuntimeConnection>;
  disconnectRuntime(): Promise<void>;
  restartRuntime(): Promise<RuntimeConnection>;
  getHardwareInfo(): Promise<RuntimeConnection['hardware']>;
  checkCompatibility(modelId: string, runtimeId: string): Promise<CompatibilityResult>;
}

// ---- Inference Service ----

export interface IInferenceService {
  createChatInference(request: ChatInferenceRequest): Promise<InferenceJob>;
  createImageInference(request: ImageInferenceRequest): Promise<InferenceJob>;
  createAudioInference(request: AudioInferenceRequest): Promise<InferenceJob>;
  getInferenceJob(id: string): Promise<InferenceJob>;
  cancelInferenceJob(id: string): Promise<void>;
  /**
   * Stream chat inference. Calls onToken for each chunk.
   * Returns the final completed job.
   */
  streamChatInference(
    request: ChatInferenceRequest,
    onToken: (token: string) => void,
  ): Promise<InferenceJob>;
}

// ---- Project Service ----

export interface IProjectService {
  listProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project>;
  createProject(input: CreateProjectInput): Promise<Project>;
  updateProject(id: string, updates: Partial<Project>): Promise<Project>;
  deleteProject(id: string): Promise<void>;
}

// ---- Billing Service ----

export interface IBillingService {
  getSubscription(): Promise<Subscription>;
  getUsage(): Promise<UsageMetrics>;
  getUsageHistory(days?: number): Promise<UsageRecord[]>;
  getPlans(): Promise<Plan[]>;
  getBillingHistory(): Promise<BillingHistory[]>;
  upgradePlan(planId: string): Promise<Subscription>;
  cancelSubscription(): Promise<Subscription>;
}
