// ============================================
// Application Entry Point
// ============================================

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import './index.css';

// Layouts
import { AppShell } from '@/components/layout/AppShell';

// Pages — Public
import { LandingPage } from '@/components/landing/LandingPage';
import { LoginPage, SignupPage } from '@/components/auth/AuthPages';
import { OnboardingPage } from '@/components/auth/OnboardingPage';

// Pages — App
import { ChatStudio } from '@/components/chat/ChatStudio';
import { ImageStudio } from '@/components/image/ImageStudio';
import { AudioStudio } from '@/components/audio/AudioStudio';
import { ModelsPage, ModelDetailPage } from '@/components/models/ModelsPage';
import { RuntimePage } from '@/components/runtime/RuntimePage';
import { ProjectsPage } from '@/components/projects/ProjectsPage';
import { BuilderPage } from '@/components/builder/BuilderPage';
import { BillingPage } from '@/components/billing/BillingPage';
import { UsagePage } from '@/components/billing/UsagePage';
import { SettingsPage } from '@/components/settings/SettingsPage';

// React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
    },
  },
});

// Studio sub-routes: default to chat
function StudioRouter() {
  return (
    <Routes>
      <Route index element={<Navigate to="chat" replace />} />
      <Route path="chat" element={<ChatStudio />} />
      <Route path="image" element={<ImageStudio />} />
      <Route path="audio" element={<AudioStudio />} />
    </Routes>
  );
}

// Model detail wrapper — extracts ID from the URL
function ModelDetailWrapper() {
  const segments = window.location.pathname.split('/');
  const modelId = segments[segments.length - 1];
  return <ModelDetailPage modelId={modelId} />;
}

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="app-canvas">
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/auth/signup" element={<SignupPage />} />

          {/* Onboarding */}
          <Route path="/app/onboarding" element={<OnboardingPage />} />

          {/* App shell with sidebar */}
          <Route path="/app" element={<AppShell />}>
            <Route index element={<Navigate to="studio" replace />} />
            <Route path="studio/*" element={<StudioRouter />} />
            <Route path="models" element={<ModelsPage />} />
            <Route path="models/:modelId" element={<ModelDetailWrapper />} />
            <Route path="runtime" element={<RuntimePage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="builder" element={<BuilderPage />} />
            <Route path="usage" element={<UsagePage />} />
            <Route path="billing" element={<BillingPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
