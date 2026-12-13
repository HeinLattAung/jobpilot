import type { ApiResponse, AuthSession, ErrorCode } from '@jobpilot/shared';
import { authStore } from './auth-store';
import { API_URL } from './env';

export class ApiError extends Error {
  constructor(
    /** `NETWORK` means the server could not be reached. */
    readonly code: ErrorCode | 'NETWORK',
    message: string,
    readonly status = 0,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  /** Sent as JSON, or as it is when it is FormData. */
  body?: object;
}

async function send<T>(path: string, { method = 'GET', body }: RequestOptions): Promise<T> {
  const headers: Record<string, string> = {};
  const token = authStore.getAccessToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const isForm = body instanceof FormData;
  if (body && !isForm) headers['Content-Type'] = 'application/json';

  let response: Response;
  let result: ApiResponse<T>;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: isForm ? body : body && JSON.stringify(body),
    });
    result = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new ApiError(
      'NETWORK',
      'Could not reach the server. Check your connection and try again.',
    );
  }
  if (!result.success) throw new ApiError(result.code, result.message, response.status);
  return result.data;
}

let refreshing: Promise<boolean> | null = null;

/**
 * Gets a new access token. Refresh tokens work once, so only one refresh may run at a time:
 * the shared promise covers this tab and the lock covers the user's other tabs.
 * Returns false, and logs out, when the session is over. Throws when the server is unreachable.
 */
export function refreshSession(): Promise<boolean> {
  refreshing ??= withTabLock(async () => {
    // Read inside the lock: another tab may just have replaced it.
    const refreshToken = authStore.getRefreshToken();
    if (!refreshToken) {
      authStore.clear();
      return false;
    }
    try {
      const session = await send<AuthSession>('/auth/refresh', {
        method: 'POST',
        body: { refreshToken },
      });
      // Logged out while this was on its way.
      if (!authStore.getRefreshToken()) return false;
      const current = authStore.getState().user;
      authStore.setSession(session);
      // Someone else logged in from another tab: drop everything cached for the previous user.
      if (current && current.id !== session.user.id) window.location.reload();
      return true;
    } catch (error) {
      if (!(error instanceof ApiError) || error.status !== 401) throw error;
      authStore.clear();
      return false;
    }
  }).finally(() => {
    refreshing = null;
  });
  return refreshing;
}

async function withTabLock(task: () => Promise<boolean>): Promise<boolean> {
  // Web Locks need a secure context (https or localhost).
  return navigator.locks ? await navigator.locks.request('jobpilot-refresh', task) : task();
}

/** Calls the API and returns `data`; refreshes an expired access token once and tries again. */
export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const hadToken = authStore.getAccessToken() !== null;
  try {
    return await send<T>(path, options);
  } catch (error) {
    const expired = error instanceof ApiError && error.status === 401 && hadToken;
    if (!expired || !(await refreshSession())) throw error;
    return send<T>(path, options);
  }
}

export function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
}
