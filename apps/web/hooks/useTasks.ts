import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CreateTaskInput, TaskView, UpdateTaskInput } from '@jobpilot/shared';
import { toast } from 'sonner';
import { api, errorMessage } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';

/** The to-dos and interviews of all jobs, by date. */
export function useTasks() {
  return useQuery({ queryKey: queryKeys.tasks, queryFn: () => api<TaskView[]>('/tasks') });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, input }: { jobId: string; input: CreateTaskInput }) =>
      api<TaskView>(`/jobs/${jobId}/tasks`, { method: 'POST', body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.tasks }),
  });
}

/** Shows the change at once and takes it back if saving fails. */
export function useUpdateTask(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    scope: { id: `task-${id}` },
    mutationFn: (changes: UpdateTaskInput) =>
      api<TaskView>(`/tasks/${id}`, { method: 'PATCH', body: changes }),
    onMutate: async (changes) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.tasks });
      queryClient.setQueryData<TaskView[]>(queryKeys.tasks, (tasks) =>
        tasks?.map((task) => (task.id === id ? { ...task, ...changes } : task)),
      );
    },
    onError: (error) => toast.error(`Not saved. ${errorMessage(error)}`),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.tasks }),
  });
}

export function useDeleteTask(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api<null>(`/tasks/${id}`, { method: 'DELETE' }),
    onSuccess: () =>
      queryClient.setQueryData<TaskView[]>(queryKeys.tasks, (tasks) =>
        tasks?.filter((task) => task.id !== id),
      ),
    onError: (error) => toast.error(errorMessage(error)),
  });
}
