'use client';

import Link from 'next/link';
import {
  EMAIL_LIMITS,
  EmailKind,
  JobStatus,
  Tone,
  type EmailView,
  type JobDetail,
} from '@jobpilot/shared';
import { Copy, FileText, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { Choice } from '@/components/common/Choice';
import { EmptyState } from '@/components/common/EmptyState';
import { SubmitButton } from '@/components/common/SubmitButton';
import { TONES } from '@/components/cover-letter/CoverLetterTab';
import { AiUsageNote } from '@/components/interview/AiUsageNote';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { useWriteEmail } from '@/hooks/useEmail';
import { useResume } from '@/hooks/useResume';
import { errorMessage } from '@/lib/api-client';
import { gmailDraftUrl, mailAppUrl } from '@/lib/gmail';

const KINDS: Record<EmailKind, string> = {
  APPLY: 'Apply for the job',
  FOLLOW_UP: 'Ask for news',
  THANK_YOU: 'Say thank you after an interview',
  REPLY: 'Reply to their email',
  WITHDRAW: 'Withdraw my application',
};
const NOTES: Record<EmailKind, string> = {
  APPLY: 'I can start in January',
  FOLLOW_UP: 'I applied through their website',
  THANK_YOU: 'I talked with Anna about the new booking page',
  REPLY: 'Yes, Tuesday at 10:00 is good for me',
  WITHDRAW: 'I accepted another job',
};
/** The email that people usually need next. */
const FIRST_KIND: Record<JobStatus, EmailKind> = {
  SAVED: EmailKind.APPLY,
  APPLIED: EmailKind.FOLLOW_UP,
  INTERVIEW: EmailKind.THANK_YOU,
  OFFER: EmailKind.REPLY,
  REJECTED: EmailKind.REPLY,
};

export interface EmailDraft {
  kind?: EmailKind;
  tone?: Tone;
  notes?: string;
  received?: string;
  email?: EmailView & { kind: EmailKind };
}

interface EmailTabProps {
  job: JobDetail;
  /** Kept by the page, so switching tabs does not lose it. */
  draft: EmailDraft;
  onDraftChange: React.Dispatch<React.SetStateAction<EmailDraft>>;
}

export function EmailTab({ job, draft, onDraftChange }: EmailTabProps) {
  const { data: resume, isPending } = useResume();
  const write = useWriteEmail(job.id);

  if (isPending) return <Skeleton className="h-64 w-full" />;
  if (!resume) {
    return (
      <EmptyState
        icon={FileText}
        text="Emails use facts from your resume, so add that first."
        action={
          <Button asChild>
            <Link href="/resume">Upload resume</Link>
          </Button>
        }
      />
    );
  }

  const { kind = FIRST_KIND[job.status], tone = Tone.FORMAL, notes = '', received = '' } = draft;
  const { email } = draft;
  const isReply = kind === EmailKind.REPLY;
  const change = (changes: EmailDraft) => onDraftChange((current) => ({ ...current, ...changes }));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    write.mutate(
      { kind, tone, notes: notes.trim(), ...(isReply && { received: received.trim() }) },
      {
        onSuccess: (written) => change({ email: { ...written, kind } }),
        onError: (error) => toast.error(errorMessage(error)),
      },
    );
  };

  return (
    <div className="grid gap-8">
      <form className="grid gap-5" onSubmit={submit}>
        <div className="flex flex-wrap gap-3">
          <Choice
            id="email-kind"
            label="What do you want to do?"
            labels={KINDS}
            value={kind}
            onChange={(value) => change({ kind: value })}
          />
          <Choice
            id="email-tone"
            label="Tone"
            labels={TONES}
            value={tone}
            onChange={(value) => change({ tone: value })}
          />
        </div>
        {isReply && (
          <div className="grid gap-2">
            <Label htmlFor="email-received">Their email</Label>
            <Textarea
              id="email-received"
              className="max-h-80 min-h-32"
              placeholder="Paste the email you got"
              required
              minLength={EMAIL_LIMITS.receivedMin}
              maxLength={EMAIL_LIMITS.received}
              value={received}
              onChange={(event) => change({ received: event.target.value })}
            />
          </div>
        )}
        <div className="grid gap-2">
          <Label htmlFor="email-notes">
            {isReply ? 'What do you want to answer?' : 'Anything to mention? (optional)'}
          </Label>
          <Textarea
            id="email-notes"
            className="min-h-20"
            placeholder={`For example: ${NOTES[kind]}`}
            maxLength={EMAIL_LIMITS.notes}
            value={notes}
            onChange={(event) => change({ notes: event.target.value })}
          />
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <SubmitButton pending={write.isPending}>
            {email ? 'Write a new one' : 'Write email'}
          </SubmitButton>
          <AiUsageNote />
        </div>
      </form>
      <div aria-live="polite" aria-busy={write.isPending}>
        {write.isPending ? (
          <div className="grid gap-3">
            <p className="text-muted-foreground text-sm">Writing your email…</p>
            <Skeleton className="h-56 w-full" />
          </div>
        ) : (
          email && (
            <WrittenEmail
              email={email}
              onChange={(changes) => change({ email: { ...email, ...changes } })}
            />
          )
        )}
      </div>
    </div>
  );
}

interface WrittenEmailProps {
  email: EmailView & { kind: EmailKind };
  onChange: (changes: Partial<EmailView>) => void;
}

function WrittenEmail({ email, onChange }: WrittenEmailProps) {
  const isReply = email.kind === EmailKind.REPLY;
  const gaps = `${isReply ? '' : email.subject}\n${email.body}`.match(/\[[^\][\n]+\]/g) ?? [];
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email.body);
      toast.success('Email text copied');
    } catch {
      toast.error('Could not copy. Select the text and copy it yourself.');
    }
  };

  return (
    <div className="grid gap-4 border-t pt-6">
      {!isReply && (
        <div className="grid gap-2">
          <Label htmlFor="email-subject">Subject</Label>
          <Input
            id="email-subject"
            value={email.subject}
            onChange={(event) => onChange({ subject: event.target.value })}
          />
        </div>
      )}
      <div className="grid gap-2">
        <Label htmlFor="email-body">Email</Label>
        <Textarea
          id="email-body"
          className="min-h-56 leading-relaxed"
          value={email.body}
          onChange={(event) => onChange({ body: event.target.value })}
        />
      </div>
      {gaps.length > 0 && (
        <p className="bg-accent rounded-lg px-3 py-2 text-sm">
          Fill in before you send: {[...new Set(gaps)].join(', ')}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        {!isReply && (
          <>
            <Button asChild>
              <a href={gmailDraftUrl(email)} target="_blank" rel="noopener noreferrer">
                <Mail aria-hidden /> Open in Gmail
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </Button>
            <Button variant="outline" asChild>
              <a href={mailAppUrl(email)}>Open in mail app</a>
            </Button>
          </>
        )}
        <Button variant={isReply ? 'default' : 'outline'} onClick={() => void copy()}>
          <Copy aria-hidden /> Copy text
        </Button>
      </div>
      <p className="text-muted-foreground max-w-prose text-sm">{nextStep(email.kind)}</p>
    </div>
  );
}

function nextStep(kind: EmailKind): string {
  if (kind === EmailKind.REPLY) {
    return 'Read it first. Then open their email, press Reply and paste the text. It is not saved here.';
  }
  const attach = kind === EmailKind.APPLY ? ', attach your resume' : '';
  return `Read it first. In your mail, add the address${attach} and press Send. It is not saved here.`;
}
