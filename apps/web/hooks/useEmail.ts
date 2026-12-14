import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { EmailInput, EmailView } from '@jobpilot/shared';
import { api } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';

export function useWriteEmail(jobId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: EmailInput) =>
      api<EmailView>(`/jobs/${jobId}/email`, { method: 'POST', body: input }),
    onSettled: () => void queryClient.invalidateQueries({ queryKey: queryKeys.aiUsage }),
  });
}
