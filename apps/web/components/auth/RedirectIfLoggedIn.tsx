'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useWhenLoggedIn } from '@/hooks/useSession';
import { keptPage, NEW_JOB_FROM_PAGE } from '@/lib/saved-page';

/** To the board, or to the job page the user was saving when they had to log in. */
export function RedirectIfLoggedIn() {
  const router = useRouter();
  useWhenLoggedIn(
    useCallback(() => router.replace(keptPage() ? NEW_JOB_FROM_PAGE : '/board'), [router]),
  );
  return null;
}
