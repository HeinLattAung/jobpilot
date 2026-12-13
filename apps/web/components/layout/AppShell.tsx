'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ErrorState } from '@/components/common/ErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { useRestoreSession } from '@/hooks/useSession';
import { BoardSearchProvider } from './board-search';
import { MobileTabBar } from './MobileTabBar';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

/** The frame around every private page. Guests are sent to the login page. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { status, error, retry } = useRestoreSession();

  useEffect(() => {
    if (status === 'guest') router.replace('/login');
  }, [status, router]);

  if (error) {
    return (
      <main className="mx-auto max-w-md px-4 py-24">
        <ErrorState error={error} onRetry={retry} />
      </main>
    );
  }
  if (status !== 'authenticated') {
    return (
      <main aria-busy className="grid gap-6 p-6" aria-label="Loading">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-64 w-full" />
      </main>
    );
  }
  return (
    <BoardSearchProvider>
      <div className="flex min-h-dvh">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col pb-20 md:pb-0">
          <Topbar />
          <main className="flex-1 p-4 md:p-6">{children}</main>
        </div>
        <MobileTabBar />
      </div>
    </BoardSearchProvider>
  );
}
