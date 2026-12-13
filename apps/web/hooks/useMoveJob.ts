import { useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { JobCard, JobDetail, MoveJobInput } from '@jobpilot/shared';
import { toast } from 'sonner';
import { api, errorMessage } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';
import { applyMove } from '@/lib/board';

const MUTATION_KEY = ['move-job'];

interface Move {
  job: JobCard;
  target: MoveJobInput;
}

/**
 * Moves a card in the cached board at once, then on the server. If that fails, only this card
 * goes back, so other moves made in the meantime are kept.
 */
export function useMoveJob() {
  const queryClient = useQueryClient();
  const { mutate } = useMutation({
    mutationKey: MUTATION_KEY,
    // One after the other: each move refers to the neighbours left by the previous one.
    scope: { id: 'move-job' },
    mutationFn: ({ job, target }: Move) =>
      api<JobDetail>(`/jobs/${job.id}/move`, { method: 'PATCH', body: target }),
    onSuccess: (moved) => queryClient.setQueryData(queryKeys.job(moved.id), moved),
    onError: (error, { job }) => {
      queryClient.setQueryData<JobCard[]>(queryKeys.jobs, (jobs) =>
        jobs?.map((card) => (card.id === job.id ? job : card)),
      );
      void queryClient.invalidateQueries({ queryKey: queryKeys.job(job.id) });
      toast.error(`Could not move "${job.title}". ${errorMessage(error)}`);
    },
    onSettled: () => {
      // Refetching while another move is waiting would briefly undo it on screen.
      if (queryClient.isMutating({ mutationKey: MUTATION_KEY }) > 1) return;
      void queryClient.invalidateQueries({ queryKey: queryKeys.jobs });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });

  return useCallback(
    (job: JobCard, target: MoveJobInput) => {
      void queryClient.cancelQueries({ queryKey: queryKeys.jobs });
      queryClient.setQueryData<JobCard[]>(
        queryKeys.jobs,
        (jobs) => jobs && applyMove(jobs, job.id, target),
      );
      queryClient.setQueryData<JobDetail>(
        queryKeys.job(job.id),
        (detail) => detail && { ...detail, status: target.status },
      );
      mutate({ job, target });
    },
    [queryClient, mutate],
  );
}
