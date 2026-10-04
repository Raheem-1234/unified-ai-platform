// ============================================
// Runtime Store
// ============================================

import { create } from 'zustand';
import type { RuntimeConnection, RuntimeStatus } from '@/types';

interface RuntimeState {
  runtime: RuntimeConnection | null;
  status: RuntimeStatus;
  setRuntime: (runtime: RuntimeConnection | null) => void;
  setStatus: (status: RuntimeStatus) => void;
}

export const useRuntimeStore = create<RuntimeState>((set) => ({
  runtime: null,
  status: 'disconnected',
  setRuntime: (runtime) =>
    set({ runtime, status: runtime?.status ?? 'disconnected' }),
  setStatus: (status) =>
    set((state) => ({
      status,
      runtime: state.runtime ? { ...state.runtime, status } : null,
    })),
}));
