// ============================================
// Service Registry
// ============================================
// Provides singleton instances of all services.
// When VITE_USE_MOCKS=true, uses mock implementations.
// When false, auth, models, and chat use the FastAPI backend.

import type {
  IAuthService,
  IModelService,
  IRuntimeService,
  IInferenceService,
  IProjectService,
  IBillingService,
  IConversationService,
} from '@/lib/api/services';
import {
  MockAuthService,
  MockModelService,
  MockRuntimeService,
  MockInferenceService,
  MockProjectService,
  MockBillingService,
} from '@/mocks/services';
import { config } from '@/config';
import { ApiAuthService } from './auth';
import { ApiModelService } from './models';
import { ApiConversationService } from './conversations';

function createServices() {
  if (config.useMocks) {
    return {
      auth: new MockAuthService() as IAuthService,
      models: new MockModelService() as IModelService,
      conversations: null as unknown as IConversationService,
      runtime: new MockRuntimeService() as IRuntimeService,
      inference: new MockInferenceService() as IInferenceService,
      projects: new MockProjectService() as IProjectService,
      billing: new MockBillingService() as IBillingService,
    };
  }

  return {
    auth: new ApiAuthService() as IAuthService,
    models: new ApiModelService() as IModelService,
    conversations: new ApiConversationService() as IConversationService,
    runtime: new MockRuntimeService() as IRuntimeService,
    inference: new MockInferenceService() as IInferenceService,
    projects: new MockProjectService() as IProjectService,
    billing: new MockBillingService() as IBillingService,
  };
}

export const services = createServices();
