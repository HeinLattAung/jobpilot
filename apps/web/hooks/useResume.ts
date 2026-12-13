import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ResumeView } from '@jobpilot/shared';
import { api, ApiError } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';

/** `data` is null when the user has no resume yet. */
export function useResume() {
  return useQuery({
    queryKey: queryKeys.resume,
    queryFn: async () => {
      try {
        return await api<ResumeView>('/resumes/active');
      } catch (error) {
        if (error instanceof ApiError && error.code === 'NO_ACTIVE_RESUME') return null;
        throw error;
      }
    },
  });
}

/** Saves a PDF file or pasted text as the active resume. */
export function useSaveResume() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (source: File | { text: string }) => {
      if (!(source instanceof File)) {
        return api<ResumeView>('/resumes/text', { method: 'POST', body: source });
      }
      const form = new FormData();
      form.append('file', source);
      return api<ResumeView>('/resumes/upload', { method: 'POST', body: form });
    },
    onSuccess: (resume) => queryClient.setQueryData(queryKeys.resume, resume),
  });
}
