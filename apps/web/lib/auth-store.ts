import { useSyncExternalStore } from 'react';
import type { AuthSession, UserProfile } from '@jobpilot/shared';

/**
 * The access token lives in memory only. The refresh token is in localStorage so a session
 * survives a page refresh; the README explains the trade-off.
 */
const REFRESH_KEY = 'jobpilot.refreshToken';

export interface AuthState {
  /** `loading` until the saved session has been checked. */
  status: 'loading' | 'guest' | 'authenticated';
  user: UserProfile | null;
}

const LOADING: AuthState = { status: 'loading', user: null };
const GUEST: AuthState = { status: 'guest', user: null };

let state: AuthState = LOADING;
let accessToken: string | null = null;
const listeners = new Set<() => void>();

function setState(next: AuthState): void {
  state = next;
  listeners.forEach((listener) => listener());
}

export const authStore = {
  getState: () => state,
  getAccessToken: () => accessToken,
  getRefreshToken: () => localStorage.getItem(REFRESH_KEY),
  setSession({ user, accessToken: access, refreshToken }: AuthSession): void {
    accessToken = access;
    localStorage.setItem(REFRESH_KEY, refreshToken);
    setState({ status: 'authenticated', user });
  },
  setUser(user: UserProfile): void {
    setState({ status: 'authenticated', user });
  },
  clear(): void {
    accessToken = null;
    localStorage.removeItem(REFRESH_KEY);
    setState(GUEST);
  },
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

/** Logs this tab out when the user logs out in another one. */
export function watchOtherTabs(): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === REFRESH_KEY && event.newValue === null) authStore.clear();
  };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}

export function useAuth(): AuthState {
  return useSyncExternalStore(
    authStore.subscribe,
    () => state,
    () => LOADING,
  );
}
