'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { API_URL } from '@/lib/env';

const SLOW_MS = 3000;

/** The free API host sleeps when idle. This wakes it on the first page and explains a long wait. */
export function ServerWaking() {
  const [waking, setWaking] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => setWaking(true), SLOW_MS);
    fetch(`${API_URL}/health`, { signal: controller.signal })
      .catch(() => undefined)
      .finally(() => {
        clearTimeout(timer);
        if (!controller.signal.aborted) setWaking(false);
      });
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 md:bottom-6"
    >
      {waking && (
        <p className="bg-foreground text-background flex items-center gap-2 rounded-lg px-4 py-2 text-sm shadow-lg">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          Waking up the server… this can take up to a minute.
        </p>
      )}
    </div>
  );
}
