import { useQuery } from '@tanstack/react-query';
import { JOB_SEARCH_LIMITS, type JobSearchView, type SearchCountry } from '@jobpilot/shared';
import { api } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';

const HOUR_MS = 3_600_000;

export function useJobSearch(query: string, country: SearchCountry | null) {
  return useQuery({
    queryKey: queryKeys.jobSearch(query, country),
    queryFn: () => {
      const params = new URLSearchParams({ q: query, ...(country && { country }) });
      return api<JobSearchView>(`/job-search?${params}`);
    },
    enabled: query.length >= JOB_SEARCH_LIMITS.queryMin,
    // The API keeps answers this long too.
    staleTime: HOUR_MS,
    retry: false,
  });
}
