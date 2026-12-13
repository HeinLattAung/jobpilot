'use client';

import { useState } from 'react';
import { JOB_LIMITS, type JobDetail } from '@jobpilot/shared';
import { toast } from 'sonner';
import { Textarea } from '@/components/ui/textarea';
import { useUpdateJob } from '@/hooks/useJobs';
import { errorMessage } from '@/lib/api-client';

export function NotesTab({ job }: { job: JobDetail }) {
  /** Text that is not saved yet. Without it the field always shows the saved notes. */
  const [draft, setDraft] = useState<string | null>(null);
  const update = useUpdateJob(job.id);

  const save = () => {
    if (draft === null) return;
    update.mutateAsync({ notes: draft }).then(
      () => setDraft((current) => (current === draft ? null : current)),
      // A toast, because the user may already be on another page.
      (error) => toast.error(`Notes not saved. ${errorMessage(error)}`),
    );
  };

  return (
    <div className="grid gap-2">
      <Textarea
        aria-label="Notes"
        aria-describedby="notes-state"
        className="min-h-40"
        maxLength={JOB_LIMITS.notes}
        placeholder="Contacts, interview questions, things to prepare…"
        value={draft ?? job.notes ?? ''}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={save}
      />
      <p
        id="notes-state"
        role="status"
        className={update.isError ? 'text-destructive text-sm' : 'text-muted-foreground text-sm'}
      >
        {update.isPending && 'Saving…'}
        {update.isSuccess && 'Saved'}
        {update.isError && `Not saved. ${errorMessage(update.error)}`}
        {update.isIdle && 'Saved automatically when you leave the field.'}
      </p>
    </div>
  );
}
