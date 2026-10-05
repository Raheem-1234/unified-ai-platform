// ============================================
// Application Configuration
// ============================================

export const config = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000',
  useMocks: import.meta.env.VITE_USE_MOCKS === 'true',
  appName: import.meta.env.VITE_APP_NAME || 'NEXORA AI',
} as const;
