'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ErrorState } from '@/components/common/ErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { useRestoreSession } from '@/hooks/useSession';
import { BoardSearchProvider } from './board-search';
import { CommandPaletteProvider } from './CommandPalette';
import { MobileTabBar } from './MobileTabBar';
import { MobileTopBar } from './MobileTopBar';
import { Sidebar } from './Sidebar';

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
      <CommandPaletteProvider>
        <div className="app flex min-h-dvh">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col pb-28 md:pb-0">
            <MobileTopBar />
            <main className="flex-1 px-4 py-6 md:px-6 md:py-8 lg:pr-8">{children}</main>
          </div>
          <MobileTabBar />
        </div>
      </CommandPaletteProvider>
    </BoardSearchProvider>
  );
}
