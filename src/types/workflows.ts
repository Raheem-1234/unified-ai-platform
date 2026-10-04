// ============================================
// Domain Types — Workflows (AI Builder)
// ============================================

export type WorkflowNodeType =
  | 'input'
  | 'prompt'
  | 'model'
  | 'embedding'
  | 'retriever'
  | 'tool'
  | 'output'
  | 'condition'
  | 'transform';

export interface WorkflowNode {
  id: string;
  type: WorkflowNodeType;
  label: string;
  position: { x: number; y: number };
  config: Record<string, unknown>;
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  projectId?: string;
  createdAt: string;
  updatedAt: string;
  status: 'draft' | 'active' | 'archived';
}
