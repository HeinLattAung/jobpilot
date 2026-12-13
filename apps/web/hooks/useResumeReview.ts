import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ResumeReviewView } from '@jobpilot/shared';
import { api } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';

/** `data` is null when no suggestions were written for this job yet. */
export function useResumeReview(jobId: string) {
  return useQuery({
    queryKey: queryKeys.resumeReview(jobId),
    queryFn: () => api<ResumeReviewView | null>(`/jobs/${jobId}/resume-review`),
  });
}

export function useReviewResume(jobId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api<ResumeReviewView>(`/jobs/${jobId}/resume-review`, { method: 'POST' }),
    onSuccess: (review) => queryClient.setQueryData(queryKeys.resumeReview(jobId), review),
    onSettled: () => void queryClient.invalidateQueries({ queryKey: queryKeys.aiUsage }),
  });
}
