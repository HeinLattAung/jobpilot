'use client';

import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { ServerWaking } from '@/components/common/ServerWaking';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ApiError } from '@/lib/api-client';
import { authStore, watchOtherTabs } from '@/lib/auth-store';

function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 10_000,
        // The server's own answers (404, 400…) will not change; only retry connection problems.
        retry: (count, error) =>
          count < 2 && (!(error instanceof ApiError) || error.status === 0 || error.status >= 500),
      },
    },
  });
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(createQueryClient);

  useEffect(() => {
    const stopWatching = watchOtherTabs();
    // One user's data must never be shown to the next one.
    const unsubscribe = authStore.subscribe(() => {
      if (authStore.getState().status === 'guest') queryClient.clear();
    });
    return () => {
      stopWatching();
      unsubscribe();
    };
  }, [queryClient]);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>{children}</TooltipProvider>
        <ServerWaking />
        <Toaster position="top-center" />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
