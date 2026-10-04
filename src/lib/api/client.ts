import { config } from '@/config';

const ACCESS_TOKEN_KEY = 'nexoraai.access-token';

interface ApiErrorPayload {
  code?: string;
  message?: string;
  details?: unknown;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function readStoredToken() {
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getApiErrorMessage(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

export class ApiClient {
  private token: string | null;
  private readonly baseUrl: string;

  constructor(baseUrl = config.apiBaseUrl) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.token = readStoredToken();
  }

  hasSession() {
    return Boolean(this.token);
  }

  setToken(token: string) {
    this.token = token;
    window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
  }

  clearToken() {
    this.token = null;
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  }

  async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const headers = new Headers(options.headers);
    headers.set('Accept', 'application/json');
    if (options.body !== undefined) headers.set('Content-Type', 'application/json');
    if (this.token) headers.set('Authorization', `Bearer ${this.token}`);

    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, { ...options, headers });
    } catch {
      throw new ApiError(0, 'network_error', 'Unable to reach the server. Check that the API is running.');
    }

    if (response.status === 204) return undefined as T;

    const payload = await response.json().catch(() => null) as ApiErrorPayload | T | null;
    if (!response.ok) {
      const error = (payload ?? {}) as ApiErrorPayload;
      throw new ApiError(
        response.status,
        error.code ?? 'request_failed',
        error.message ?? `Request failed (${response.status}).`,
        error.details,
      );
    }
    return payload as T;
  }
}

export const apiClient = new ApiClient();
