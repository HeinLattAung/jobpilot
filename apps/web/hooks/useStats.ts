import { useQuery } from '@tanstack/react-query';
import type { Stats } from '@jobpilot/shared';
import { api } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';

export function useStats() {
  return useQuery({
    queryKey: queryKeys.stats,
    queryFn: () => api<Stats>(`/stats?tzOffset=${new Date().getTimezoneOffset()}`),
  });
}
