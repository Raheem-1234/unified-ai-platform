// ============================================
// Mock Service Implementations
// ============================================
// These mock services simulate backend behavior for frontend development.
// They will be replaced with real API services when the FastAPI backend is ready.

import type {
  IAuthService,
  IModelService,
  IRuntimeService,
  IInferenceService,
  IProjectService,
  IBillingService,
} from '@/lib/api/services';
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
  ChatMessage,
} from '@/types';
import {
  MOCK_USER,
  MOCK_MODELS,
  MOCK_RUNTIME_LOCAL,
  MOCK_RUNTIME_OPTIONS,
  MOCK_PROJECTS,
  MOCK_PLANS,
  MOCK_SUBSCRIPTION,
  MOCK_USAGE,
  MOCK_USAGE_HISTORY,
  MOCK_BILLING_HISTORY,
} from '@/mocks/data';
import { generateId, sleep } from '@/lib/utils';

// ---- Mock Auth Service ----

export class MockAuthService implements IAuthService {
  private user: User | null = null;

  async getCurrentUser(): Promise<User | null> {
    await sleep(300);
    return this.user;
  }

  async signIn(_credentials: SignInCredentials): Promise<AuthSession> {
    await sleep(800);
    this.user = { ...MOCK_USER };
    return {
      user: this.user,
      accessToken: 'mock-access-token',
      expiresAt: new Date(Date.now() + 3600000).toISOString(),
    };
  }

  async signUp(_credentials: SignUpCredentials): Promise<AuthSession> {
    await sleep(1000);
    this.user = { ...MOCK_USER };
    return {
      user: this.user,
      accessToken: 'mock-access-token',
      expiresAt: new Date(Date.now() + 3600000).toISOString(),
    };
  }

  async signOut(): Promise<void> {
    await sleep(300);
    this.user = null;
  }

}

// ---- Mock Model Service ----

export class MockModelService implements IModelService {
  async listModels(params?: ModelSearchParams): Promise<Model[]> {
    await sleep(400);
    let models = [...MOCK_MODELS];

    if (params?.task) {
      models = models.filter(m => m.task === params.task);
    }
    if (params?.provider) {
      models = models.filter(m => m.provider === params.provider);
    }
    if (params?.query) {
      const q = params.query.toLowerCase();
      models = models.filter(
        m =>
          m.name.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q) ||
          m.tags.some(t => t.toLowerCase().includes(q)),
      );
    }
    if (params?.runtimeCompatible) {
      models = models.filter(m => m.supportedRuntimes.includes(params.runtimeCompatible!));
    }
    if (params?.sortBy) {
      models.sort((a, b) => {
        const order = params.sortOrder === 'desc' ? -1 : 1;
        const key = params.sortBy!;
        if (key === 'name') return a.name.localeCompare(b.name) * order;
        if (key === 'downloads') return ((a.downloads ?? 0) - (b.downloads ?? 0)) * order;
        if (key === 'rating') return ((a.rating ?? 0) - (b.rating ?? 0)) * order;
        return 0;
      });
    }

    return models;
  }

  async getModel(id: string): Promise<Model> {
    await sleep(300);
    const model = MOCK_MODELS.find(m => m.id === id);
    if (!model) throw new Error(`Model not found: ${id}`);
    return model;
  }

  async searchModels(query: string): Promise<Model[]> {
    return this.listModels({ query });
  }

  async getRecommendedModels(task?: ModelTask): Promise<Model[]> {
    await sleep(300);
    if (task) return MOCK_MODELS.filter(m => m.task === task).slice(0, 2);
    return MOCK_MODELS.slice(0, 3);
  }

  async getModelsByTask(task: ModelTask): Promise<Model[]> {
    return this.listModels({ task });
  }
}

// ---- Mock Runtime Service ----

export class MockRuntimeService implements IRuntimeService {
  private runtime: RuntimeConnection = { ...MOCK_RUNTIME_LOCAL };

  async getCurrentRuntime(): Promise<RuntimeConnection | null> {
    await sleep(300);
    return { ...this.runtime };
  }

  async listRuntimeOptions(): Promise<RuntimeOption[]> {
    await sleep(300);
    return [...MOCK_RUNTIME_OPTIONS];
  }

  async connectRuntime(optionId: string): Promise<RuntimeConnection> {
    await sleep(1500);
    const option = MOCK_RUNTIME_OPTIONS.find(o => o.id === optionId);
    if (!option) throw new Error(`Runtime option not found: ${optionId}`);

    this.runtime = {
      id: optionId,
      type: option.type,
      status: 'connected',
      hardware: option.hardware,
      connectedAt: new Date().toISOString(),
      managedTier: option.managedTier,
    };
    return { ...this.runtime };
  }

  async disconnectRuntime(): Promise<void> {
    await sleep(500);
    this.runtime = { ...MOCK_RUNTIME_LOCAL, status: 'disconnected' };
  }

  async restartRuntime(): Promise<RuntimeConnection> {
    await sleep(2000);
    this.runtime = { ...this.runtime, status: 'connected', connectedAt: new Date().toISOString() };
    return { ...this.runtime };
  }

  async getHardwareInfo(): Promise<RuntimeConnection['hardware']> {
    await sleep(200);
    return { ...this.runtime.hardware };
  }

  async checkCompatibility(modelId: string, _runtimeId: string): Promise<CompatibilityResult> {
    await sleep(300);
    const model = MOCK_MODELS.find(m => m.id === modelId);
    if (!model) throw new Error(`Model not found: ${modelId}`);

    const available = this.runtime.hardware.vram;
    const required = model.requirements.minVram;
    const compatible = available >= required;

    return {
      compatible,
      vramSufficient: available >= required,
      ramSufficient: this.runtime.hardware.ram >= model.requirements.minRam,
      diskSufficient: this.runtime.hardware.diskFree >= model.requirements.diskSpace,
      requiredVram: required,
      availableVram: available,
      requiredRam: model.requirements.minRam,
      availableRam: this.runtime.hardware.ram,
      recommendation: compatible ? undefined : 'Switch to a managed runtime with more VRAM.',
      suggestedTier: compatible ? undefined : 'performance',
    };
  }
}

// ---- Mock Inference Service ----

const MOCK_CHAT_RESPONSES = [
  "I'll help you with that. Based on the context you've provided, here's my analysis:\n\nThe approach you're considering has several advantages. First, it separates concerns effectively, making the codebase more maintainable. Second, the abstraction layer ensures you can swap implementations without affecting the UI layer.\n\nLet me know if you'd like me to elaborate on any specific aspect.",
  "That's a great question. Let me break it down:\n\n1. **Architecture**: The service layer pattern ensures clean separation between your frontend and backend concerns.\n2. **Scalability**: This approach scales well because each service can be independently updated.\n3. **Testing**: Mock services make it straightforward to test UI components in isolation.\n\nWould you like me to explore any of these points further?",
];

export class MockInferenceService implements IInferenceService {
  async createChatInference(request: ChatInferenceRequest): Promise<InferenceJob> {
    await sleep(500);
    const responseText = MOCK_CHAT_RESPONSES[Math.floor(Math.random() * MOCK_CHAT_RESPONSES.length)];
    const resultMessage: ChatMessage = {
      id: generateId(),
      role: 'assistant',
      content: responseText,
      timestamp: new Date().toISOString(),
    };

    return {
      id: generateId(),
      type: 'chat',
      modelId: request.modelId,
      runtimeId: request.runtimeId,
      status: 'completed',
      progress: 100,
      createdAt: new Date().toISOString(),
      startedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      result: {
        message: resultMessage,
        usage: { promptTokens: 150, completionTokens: 200, totalTokens: 350 },
        finishReason: 'stop',
      },
    };
  }

  async streamChatInference(
    request: ChatInferenceRequest,
    onToken: (token: string) => void,
  ): Promise<InferenceJob> {
    const responseText = MOCK_CHAT_RESPONSES[Math.floor(Math.random() * MOCK_CHAT_RESPONSES.length)];
    const words = responseText.split(' ');

    for (const word of words) {
      await sleep(30 + Math.random() * 50);
      onToken(word + ' ');
    }

    const resultMessage: ChatMessage = {
      id: generateId(),
      role: 'assistant',
      content: responseText,
      timestamp: new Date().toISOString(),
    };

    return {
      id: generateId(),
      type: 'chat',
      modelId: request.modelId,
      runtimeId: request.runtimeId,
      status: 'completed',
      progress: 100,
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      result: {
        message: resultMessage,
        usage: { promptTokens: 150, completionTokens: words.length, totalTokens: 150 + words.length },
        finishReason: 'stop',
      },
    };
  }

  async createImageInference(request: ImageInferenceRequest): Promise<InferenceJob> {
    await sleep(3000);
    return {
      id: generateId(),
      type: 'image',
      modelId: request.modelId,
      runtimeId: request.runtimeId,
      status: 'completed',
      progress: 100,
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      result: {
        images: [
          {
            id: generateId(),
            url: `https://picsum.photos/seed/${Date.now()}/${request.width || 512}/${request.height || 512}`,
            width: request.width || 512,
            height: request.height || 512,
            prompt: request.prompt,
          },
        ],
        seed: request.seed || Math.floor(Math.random() * 999999),
        steps: request.steps || 30,
      },
    };
  }

  async createAudioInference(request: AudioInferenceRequest): Promise<InferenceJob> {
    await sleep(2000);
    return {
      id: generateId(),
      type: 'audio',
      modelId: request.modelId,
      runtimeId: request.runtimeId,
      status: 'completed',
      progress: 100,
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      result: {
        audioUrl: 'mock://audio-output.mp3',
        duration: Math.ceil(request.text.length / 15),
        format: request.format || 'mp3',
        sampleRate: 44100,
      },
    };
  }

  async getInferenceJob(id: string): Promise<InferenceJob> {
    await sleep(200);
    return {
      id,
      type: 'chat',
      modelId: 'mock-model-alpha',
      runtimeId: 'rt-local-001',
      status: 'completed',
      progress: 100,
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
    };
  }

  async cancelInferenceJob(_id: string): Promise<void> {
    await sleep(200);
  }
}

// ---- Mock Project Service ----

export class MockProjectService implements IProjectService {
  private projects: Project[] = [...MOCK_PROJECTS];

  async listProjects(): Promise<Project[]> {
    await sleep(400);
    return [...this.projects];
  }

  async getProject(id: string): Promise<Project> {
    await sleep(300);
    const project = this.projects.find(p => p.id === id);
    if (!project) throw new Error(`Project not found: ${id}`);
    return { ...project };
  }

  async createProject(input: CreateProjectInput): Promise<Project> {
    await sleep(500);
    const project: Project = {
      id: generateId(),
      name: input.name,
      type: input.type,
      description: input.description,
      modelId: input.modelId,
      settings: {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.projects.unshift(project);
    return project;
  }

  async updateProject(id: string, updates: Partial<Project>): Promise<Project> {
    await sleep(400);
    const idx = this.projects.findIndex(p => p.id === id);
    if (idx < 0) throw new Error(`Project not found: ${id}`);
    this.projects[idx] = { ...this.projects[idx], ...updates, updatedAt: new Date().toISOString() };
    return { ...this.projects[idx] };
  }

  async deleteProject(id: string): Promise<void> {
    await sleep(300);
    this.projects = this.projects.filter(p => p.id !== id);
  }
}

// ---- Mock Billing Service ----

export class MockBillingService implements IBillingService {
  async getSubscription(): Promise<Subscription> {
    await sleep(300);
    return { ...MOCK_SUBSCRIPTION };
  }

  async getUsage(): Promise<UsageMetrics> {
    await sleep(300);
    return { ...MOCK_USAGE };
  }

  async getUsageHistory(_days?: number): Promise<UsageRecord[]> {
    await sleep(400);
    return [...MOCK_USAGE_HISTORY];
  }

  async getPlans(): Promise<Plan[]> {
    await sleep(300);
    return [...MOCK_PLANS];
  }

  async getBillingHistory(): Promise<BillingHistory[]> {
    await sleep(300);
    return [...MOCK_BILLING_HISTORY];
  }

  async upgradePlan(planId: string): Promise<Subscription> {
    await sleep(1000);
    const plan = MOCK_PLANS.find(p => p.id === planId);
    if (!plan) throw new Error(`Plan not found: ${planId}`);
    return {
      ...MOCK_SUBSCRIPTION,
      planId,
      plan,
    };
  }

  async cancelSubscription(): Promise<Subscription> {
    await sleep(500);
    return { ...MOCK_SUBSCRIPTION, cancelAtPeriodEnd: true };
  }
}
