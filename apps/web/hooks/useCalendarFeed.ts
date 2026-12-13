import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CalendarFeedView } from '@jobpilot/shared';
import { toast } from 'sonner';
import { api, errorMessage } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';

/** The private link that calendar apps follow. */
export function useCalendarFeed(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.calendarFeed,
    queryFn: () => api<CalendarFeedView>('/calendar-feed'),
    enabled,
  });
}

/** On makes a new link, which replaces an older one. */
export function useSetCalendarFeed() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (on: boolean) =>
      api<CalendarFeedView>('/calendar-feed', { method: on ? 'POST' : 'DELETE' }),
    onSuccess: (feed) => queryClient.setQueryData(queryKeys.calendarFeed, feed),
    onError: (error) => toast.error(errorMessage(error)),
  });
}
