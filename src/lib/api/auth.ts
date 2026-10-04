import type { AuthSession, SignInCredentials, SignUpCredentials, User } from '@/types';
import type { IAuthService } from './services';
import { apiClient } from './client';

interface ApiUser {
  id: string;
  email: string;
  name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface ApiTokenResponse {
  access_token: string;
  token_type: 'bearer';
  expires_at: string;
  user: ApiUser;
}

function toUser(user: ApiUser): User {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    isActive: user.is_active,
    createdAt: user.created_at,
    updatedAt: user.updated_at,
  };
}

function toSession(response: ApiTokenResponse): AuthSession {
  apiClient.setToken(response.access_token);
  return {
    accessToken: response.access_token,
    expiresAt: response.expires_at,
    user: toUser(response.user),
  };
}

export class ApiAuthService implements IAuthService {
  async getCurrentUser(): Promise<User | null> {
    if (!apiClient.hasSession()) return null;
    try {
      return toUser(await apiClient.request<ApiUser>('/auth/me'));
    } catch (error) {
      if (error instanceof Error && 'status' in error && error.status === 401) apiClient.clearToken();
      throw error;
    }
  }

  async signIn(credentials: SignInCredentials): Promise<AuthSession> {
    const response = await apiClient.request<ApiTokenResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    return toSession(response);
  }

  async signUp(credentials: SignUpCredentials): Promise<AuthSession> {
    const response = await apiClient.request<ApiTokenResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    return toSession(response);
  }

  async signOut(): Promise<void> {
    // The API currently uses stateless bearer tokens, so sign-out is local token removal.
    apiClient.clearToken();
  }
}
