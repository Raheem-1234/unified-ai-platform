// ============================================
// Domain Types — Projects
// ============================================

export type ProjectType = 'chat' | 'image' | 'audio' | 'workflow';

export interface Project {
  id: string;
  name: string;
  type: ProjectType;
  description?: string;
  modelId?: string;
  runtimeId?: string;
  settings: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  lastOpenedAt?: string;
}

export interface CreateProjectInput {
  name: string;
  type: ProjectType;
  description?: string;
  modelId?: string;
}
