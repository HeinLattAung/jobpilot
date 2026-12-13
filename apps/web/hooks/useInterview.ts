import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AiUsageView, InterviewAnswerInput, InterviewQuestionView } from '@jobpilot/shared';
import { api } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';

export function useInterview(jobId: string) {
  return useQuery({
    queryKey: queryKeys.interview(jobId),
    queryFn: () => api<InterviewQuestionView[]>(`/jobs/${jobId}/interview`),
  });
}

export function useWriteQuestions(jobId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api<InterviewQuestionView[]>(`/jobs/${jobId}/interview`, { method: 'POST' }),
    onSuccess: (questions) => queryClient.setQueryData(queryKeys.interview(jobId), questions),
    onSettled: () => void queryClient.invalidateQueries({ queryKey: queryKeys.aiUsage }),
  });
}

export function useAnswerQuestion(jobId: string, questionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: InterviewAnswerInput) =>
      api<InterviewQuestionView>(`/jobs/${jobId}/interview/${questionId}/answers`, {
        method: 'POST',
        body: input,
      }),
    onSuccess: (updated) =>
      queryClient.setQueryData<InterviewQuestionView[]>(queryKeys.interview(jobId), (questions) =>
        questions?.map((question) => (question.id === updated.id ? updated : question)),
      ),
    onSettled: () => void queryClient.invalidateQueries({ queryKey: queryKeys.aiUsage }),
  });
}

export function useAiUsage() {
  return useQuery({
    queryKey: queryKeys.aiUsage,
    queryFn: () => api<AiUsageView>('/ai-usage'),
  });
}
