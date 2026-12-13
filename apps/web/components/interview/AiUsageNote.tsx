'use client';

import { useAiUsage } from '@/hooks/useInterview';

/** "36 of 40 AI requests left today", so the limit is never a surprise. */
export function AiUsageNote() {
  const { data } = useAiUsage();
  if (!data) return null;
  return (
    <p className="text-muted-foreground text-sm">
      {Math.max(0, data.limit - data.used)} of {data.limit} AI requests left today
    </p>
  );
}
