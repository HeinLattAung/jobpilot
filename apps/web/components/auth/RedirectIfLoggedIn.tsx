'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useWhenLoggedIn } from '@/hooks/useSession';

export function RedirectIfLoggedIn() {
  const router = useRouter();
  useWhenLoggedIn(useCallback(() => router.replace('/board'), [router]));
  return null;
}
