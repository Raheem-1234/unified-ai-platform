// ============================================
// Domain Types — Runtime & Hardware
// ============================================

export type RuntimeType = 'local' | 'managed';

export type RuntimeStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'starting'
  | 'loading_model'
  | 'ready'
  | 'busy'
  | 'stopping'
  | 'error';

export type ManagedTier = 'standard' | 'performance' | 'high_performance';

export interface HardwareInfo {
  cpu: string;
  cpuCores: number;
  ram: number;       // in GB
  gpu: string;
  vram: number;      // in GB
  diskFree: number;  // in GB
  os: string;
}

export interface RuntimeConnection {
  id: string;
  type: RuntimeType;
  status: RuntimeStatus;
  hardware: HardwareInfo;
  connectedAt?: string;
  loadedModelId?: string;
  region?: string;
  managedTier?: ManagedTier;
  error?: string;
}

export interface RuntimeOption {
  id: string;
  type: RuntimeType;
  name: string;
  description: string;
  managedTier?: ManagedTier;
  hardware: HardwareInfo;
  pricePerHour?: number;
  available: boolean;
}

export interface CompatibilityResult {
  compatible: boolean;
  vramSufficient: boolean;
  ramSufficient: boolean;
  diskSufficient: boolean;
  requiredVram: number;
  availableVram: number;
  requiredRam: number;
  availableRam: number;
  recommendation?: string;
  suggestedTier?: ManagedTier;
}
