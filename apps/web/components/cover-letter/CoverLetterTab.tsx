'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Length, Tone } from '@jobpilot/shared';
import { Copy, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/common/EmptyState';
import { SubmitButton } from '@/components/common/SubmitButton';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { useAnalysis, useGenerateCoverLetter } from '@/hooks/useAnalysis';
import { useResume } from '@/hooks/useResume';
import { errorMessage } from '@/lib/api-client';

const TONES: Record<Tone, string> = { FORMAL: 'Formal', FRIENDLY: 'Friendly' };
const LENGTHS: Record<Length, string> = {
  SHORT: 'Short, about 150 words',
  MEDIUM: 'Medium, about 250 words',
};

export function CoverLetterTab({ jobId }: { jobId: string }) {
  const { data: analysis, isPending } = useAnalysis(jobId);
  const { data: resume, isPending: resumePending } = useResume();
  const generate = useGenerateCoverLetter(jobId);
  const [options, setOptions] = useState<{ tone?: Tone; length?: Length }>({});
  /** The user's edits; null shows the generated letter. */
  const [edited, setEdited] = useState<string | null>(null);

  if (isPending || resumePending) return <Skeleton className="h-64 w-full" />;
  if (!resume) {
    return (
      <EmptyState
        icon={FileText}
        text="A cover letter is written from your resume, so add that first."
        action={
          <Button asChild>
            <Link href="/resume">Upload resume</Link>
          </Button>
        }
      />
    );
  }
  if (!analysis) {
    return <EmptyState icon={FileText} text="Analyze this job first, then write a cover letter." />;
  }

  const tone = options.tone ?? analysis.coverLetterTone ?? Tone.FORMAL;
  const length = options.length ?? analysis.coverLetterLength ?? Length.SHORT;
  const letter = edited ?? analysis.coverLetter;

  const write = () =>
    generate.mutate(
      { tone, length },
      {
        onSuccess: () => setEdited(null),
        onError: (error) => toast.error(errorMessage(error)),
      },
    );
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(letter ?? '');
      toast.success('Cover letter copied');
    } catch {
      toast.error('Could not copy. Select the text and copy it yourself.');
    }
  };

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end gap-3">
        <Choice
          id="tone"
          label="Tone"
          labels={TONES}
          value={tone}
          onChange={(value) => setOptions({ ...options, tone: value })}
        />
        <Choice
          id="length"
          label="Length"
          labels={LENGTHS}
          value={length}
          onChange={(value) => setOptions({ ...options, length: value })}
        />
        <SubmitButton type="button" pending={generate.isPending} onClick={write}>
          {letter ? 'Write a new one' : 'Generate'}
        </SubmitButton>
      </div>
      <div aria-live="polite" aria-busy={generate.isPending}>
        {generate.isPending ? (
          <div className="grid gap-3">
            <p className="text-muted-foreground text-sm">Writing your letter…</p>
            <Skeleton className="h-64 w-full" />
          </div>
        ) : letter === null ? (
          <p className="text-muted-foreground max-w-prose text-sm">
            The letter only uses facts from your resume. Read it before you send it.
          </p>
        ) : (
          <div className="grid gap-3">
            <Textarea
              aria-label="Cover letter"
              className="min-h-64 leading-relaxed"
              value={letter}
              onChange={(event) => setEdited(event.target.value)}
            />
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outline" onClick={() => void copy()}>
                <Copy aria-hidden /> Copy
              </Button>
              {edited !== null && (
                <p className="text-muted-foreground text-sm">
                  Your edits are not saved here. Copy the letter before you leave.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface ChoiceProps<T extends string> {
  id: string;
  label: string;
  labels: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
}

function Choice<T extends string>({ id, label, labels, value, onChange }: ChoiceProps<T>) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={(next) => onChange(next as T)}>
        <SelectTrigger id={id} className="min-w-32">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {(Object.keys(labels) as T[]).map((key) => (
            <SelectItem key={key} value={key}>
              {labels[key]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
