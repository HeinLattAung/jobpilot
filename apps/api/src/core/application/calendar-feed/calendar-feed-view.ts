import type { CalendarFeedView } from '@jobpilot/shared';

export const toFeedView = (token: string | null): CalendarFeedView => ({
  path: token && `/calendar/${token}.ics`,
});
