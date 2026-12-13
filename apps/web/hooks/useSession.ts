import { useEffect } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import type { AuthSession, LoginInput, RegisterInput } from '@jobpilot/shared';
import { api, refreshSession } from '@/lib/api-client';
import { authStore, useAuth } from '@/lib/auth-store';

/** Restores the saved session after a page load. */
export function useRestoreSession() {
  const auth = useAuth();
  const { error, refetch } = useQuery({
    queryKey: ['session'],
    queryFn: refreshSession,
    enabled: auth.status === 'loading',
    staleTime: Infinity,
    gcTime: 0,
  });
  return { ...auth, error: auth.status === 'loading' ? error : null, retry: () => void refetch() };
}

function useStartSession<T extends object | void>(path: string) {
  return useMutation({
    mutationFn: (body: T) =>
      api<AuthSession>(path, { method: 'POST', body: (body ?? undefined) as object | undefined }),
    onSuccess: (session) => authStore.setSession(session),
  });
}

export const useLogin = () => useStartSession<LoginInput>('/auth/login');
export const useRegister = () => useStartSession<RegisterInput>('/auth/register');
export const useDemoLogin = () => useStartSession<void>('/auth/demo');

const LOGOUT_WAIT_MS = 3000;

export async function logout(): Promise<void> {
  // Log out here even when the server cannot be reached, or needs a minute to wake up.
  await Promise.race([
    api('/auth/logout', { method: 'POST' }).catch(() => undefined),
    new Promise((resolve) => setTimeout(resolve, LOGOUT_WAIT_MS)),
  ]);
  authStore.clear();
}

/** Calls `onLogin` as soon as there is a session, also one restored from an earlier visit. */
export function useWhenLoggedIn(onLogin: () => void): void {
  const { status } = useRestoreSession();
  useEffect(() => {
    if (status === 'authenticated') onLogin();
  }, [status, onLogin]);
}
