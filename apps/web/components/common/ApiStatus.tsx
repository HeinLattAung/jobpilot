'use client';

import { useEffect, useState } from 'react';
import { healthResponseSchema } from '@jobpilot/shared';
import { API_URL } from '@/lib/env';

type Status = 'checking' | 'ok' | 'down';

const LABELS: Record<Status, string> = {
  checking: 'Checking API…',
  ok: 'API is online',
  down: 'API is unreachable',
};

const DOT: Record<Status, string> = {
  checking: 'bg-amber-400',
  ok: 'bg-green-500',
  down: 'bg-red-500',
};

export function ApiStatus() {
  const [status, setStatus] = useState<Status>('checking');

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/health`, { signal: controller.signal })
      .then((res) => res.json())
      .then((body: unknown) =>
        setStatus(healthResponseSchema.safeParse(body).success ? 'ok' : 'down'),
      )
      .catch(() => {
        if (!controller.signal.aborted) setStatus('down');
      });
    return () => controller.abort();
  }, []);

  return (
    <p
      role="status"
      aria-live="polite"
      className="text-muted-foreground flex items-center gap-2 text-sm"
    >
      <span className={`size-2 rounded-full ${DOT[status]}`} aria-hidden />
      {LABELS[status]}
    </p>
  );
}
