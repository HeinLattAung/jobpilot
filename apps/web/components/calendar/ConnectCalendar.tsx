'use client';

import { useState } from 'react';
import { CalendarSync, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { ErrorState } from '@/components/common/ErrorState';
import { Panel } from '@/components/common/Panel';
import { SubmitButton } from '@/components/common/SubmitButton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useCalendarFeed, useSetCalendarFeed } from '@/hooks/useCalendarFeed';
import { useAuth } from '@/lib/auth-store';
import { API_URL } from '@/lib/env';

/** Puts every date in the user's own calendar through a private link that the calendar follows. */
export function ConnectCalendar() {
  const isDemo = useAuth().user?.isDemo ?? true;
  const { data: feed, error, refetch } = useCalendarFeed(!isDemo);
  const setFeed = useSetCalendarFeed();

  const content = () => {
    if (isDemo) {
      return (
        <p className="text-muted-foreground max-w-prose">
          Your interviews and to-dos can appear in Google Calendar by themselves. The demo account
          is shared, so create a free account to connect your own calendar.
        </p>
      );
    }
    if (feed?.path) {
      return <Connected url={`${API_URL}${feed.path}`} onChange={setFeed.mutate} />;
    }
    if (feed) {
      return (
        <div className="grid justify-items-start gap-5">
          <p className="text-muted-foreground max-w-prose">
            Connect once, and every interview and to-do with a date appears in your calendar by
            itself. It works with Google Calendar, Apple Calendar and Outlook.
          </p>
          <SubmitButton
            type="button"
            pending={setFeed.isPending}
            onClick={() => setFeed.mutate(true)}
          >
            <CalendarSync aria-hidden /> Connect my calendar
          </SubmitButton>
        </div>
      );
    }
    if (error) return <ErrorState error={error} onRetry={() => void refetch()} />;
    return <Skeleton className="h-24" aria-busy aria-label="Loading" />;
  };

  return <Panel title="Your own calendar">{content()}</Panel>;
}

const QUESTIONS = {
  renew: {
    title: 'Make a new link?',
    description:
      'The old link stops working. Calendars that use it stop getting your dates until you add the new link.',
    confirmLabel: 'Make new link',
  },
  off: {
    title: 'Turn off the link?',
    description: 'Your calendar stops getting your dates. You can connect it again at any time.',
    confirmLabel: 'Turn off',
  },
};

function Connected({ url, onChange }: { url: string; onChange: (on: boolean) => void }) {
  const [asking, setAsking] = useState<keyof typeof QUESTIONS | null>(null);
  // Calendar apps use this start instead of https to follow a calendar, not just import it once.
  const followUrl = url.replace(/^https?:/, 'webcal:');
  const googleUrl = `https://calendar.google.com/calendar/render?${new URLSearchParams({ cid: followUrl })}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied');
    } catch {
      toast.error('Could not copy. Select the link and copy it yourself.');
    }
  };

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <a href={googleUrl} target="_blank" rel="noopener noreferrer">
            Add to Google Calendar
          </a>
        </Button>
        <Button variant="outline" asChild>
          <a href={followUrl}>Add to Apple Calendar or Outlook</a>
        </Button>
      </div>
      <div className="text-muted-foreground grid max-w-prose gap-2">
        <p>
          You only do this once. Google looks for changes about once or twice a day, so a new date
          can take up to a day to appear. For a date that is close, open its menu and choose{' '}
          <span className="text-foreground">Add to Google Calendar</span>.
        </p>
        <p>Keep the link private. Anyone who has it can see your dates.</p>
      </div>
      <div className="flex max-w-prose gap-2">
        <Input
          readOnly
          aria-label="Private calendar link"
          value={url}
          onFocus={(event) => event.target.select()}
        />
        <Button variant="outline" onClick={() => void copy()}>
          <Copy aria-hidden /> Copy
        </Button>
      </div>
      <div className="-ml-4 flex flex-wrap">
        <Button variant="ghost" onClick={() => setAsking('renew')}>
          Make a new link
        </Button>
        <Button variant="ghost" onClick={() => setAsking('off')}>
          Turn off
        </Button>
      </div>
      <ConfirmDialog
        open={asking !== null}
        onOpenChange={(open) => !open && setAsking(null)}
        {...QUESTIONS[asking ?? 'off']}
        onConfirm={() => onChange(asking === 'renew')}
      />
    </div>
  );
}
