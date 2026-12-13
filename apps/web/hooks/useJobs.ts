import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CreateJobInput, JobCard, JobDetail, UpdateJobInput } from '@jobpilot/shared';
import { isRunning } from '@/hooks/useAnalysis';
import { api } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';

const ANALYSIS_POLL_MS = 4000;

export function useJobs() {
  return useQuery({
    queryKey: queryKeys.jobs,
    queryFn: () => api<JobCard[]>('/jobs'),
    // Keep the score badges up to date while any job is being analyzed.
    refetchInterval: ({ state }) =>
      state.data?.some((job) => isRunning(job.analysis)) ? ANALYSIS_POLL_MS : false,
  });
}

export function useJob(id: string) {
  return useQuery({ queryKey: queryKeys.job(id), queryFn: () => api<JobDetail>(`/jobs/${id}`) });
}

export function useCreateJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateJobInput) => api<JobDetail>('/jobs', { method: 'POST', body: input }),
    onSuccess: (job) => {
      queryClient.setQueryData(queryKeys.job(job.id), job);
      void queryClient.invalidateQueries({ queryKey: queryKeys.jobs });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
}

export function useUpdateJob(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    // One at a time, so an older edit cannot arrive last.
    scope: { id: `update-job-${id}` },
    mutationFn: (changes: UpdateJobInput) =>
      api<JobDetail>(`/jobs/${id}`, { method: 'PATCH', body: changes }),
    onSuccess: (job) => {
      queryClient.setQueryData(queryKeys.job(id), job);
      void queryClient.invalidateQueries({ queryKey: queryKeys.jobs });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks });
    },
  });
}

export function useDeleteJob(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api<null>(`/jobs/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.setQueryData<JobCard[]>(queryKeys.jobs, (jobs) =>
        jobs?.filter((job) => job.id !== id),
      );
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
}
