import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AnalysisStatus,
  AnalysisView,
  CoverLetterOptions,
  CoverLetterResult,
} from '@jobpilot/shared';
import { api, ApiError } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';

const POLL_MS = 2000;

export function isRunning(analysis: { status: AnalysisStatus } | null | undefined): boolean {
  return analysis?.status === 'PENDING' || analysis?.status === 'PROCESSING';
}

/** `data` is null when the job has not been analyzed. Polls until the analysis has finished. */
export function useAnalysis(jobId: string) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.analysis(jobId),
    queryFn: async () => {
      try {
        return await api<AnalysisView>(`/jobs/${jobId}/analysis`);
      } catch (error) {
        if (error instanceof ApiError && error.code === 'ANALYSIS_NOT_FOUND') return null;
        throw error;
      }
    },
    refetchInterval: ({ state }) => (isRunning(state.data) ? POLL_MS : false),
  });

  const status = query.data?.status;
  useEffect(() => {
    if (status !== 'DONE' && status !== 'FAILED') return;
    void queryClient.invalidateQueries({ queryKey: queryKeys.jobs });
    void queryClient.invalidateQueries({ queryKey: queryKeys.stats });
  }, [status, queryClient]);

  return query;
}

export function useRequestAnalysis(jobId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api<AnalysisView>(`/jobs/${jobId}/analysis`, { method: 'POST' }),
    onSuccess: (analysis) => {
      queryClient.setQueryData(queryKeys.analysis(jobId), analysis);
      void queryClient.invalidateQueries({ queryKey: queryKeys.aiUsage });
    },
  });
}

export function useGenerateCoverLetter(jobId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (options: CoverLetterOptions) =>
      api<CoverLetterResult>(`/jobs/${jobId}/cover-letter`, { method: 'POST', body: options }),
    onSuccess: ({ coverLetter }, { tone, length }) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.aiUsage });
      queryClient.setQueryData<AnalysisView | null>(
        queryKeys.analysis(jobId),
        (analysis) =>
          analysis && {
            ...analysis,
            coverLetter,
            coverLetterTone: tone,
            coverLetterLength: length,
          },
      );
    },
  });
}
