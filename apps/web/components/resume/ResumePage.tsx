'use client';

import { FileText } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { useResume } from '@/hooks/useResume';
import { useAuth } from '@/lib/auth-store';
import { formatDate } from '@/lib/format';
import { ResumeForm } from './ResumeForm';

export function ResumePage() {
  const { user } = useAuth();
  const { data: resume, error, isPending, refetch } = useResume();

  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Resume</h1>
      {user?.isDemo ? (
        <p className="bg-accent rounded-xl px-4 py-3 text-sm">
          The demo account is shared, so you cannot change its resume. Create a free account to use
          your own.
        </p>
      ) : (
        <ResumeForm hasResume={!!resume} />
      )}
      {isPending && <Skeleton className="h-72 w-full rounded-xl" />}
      {error && !resume && <ErrorState error={error} onRetry={() => void refetch()} />}
      {resume === null && (
        <EmptyState icon={FileText} text="No resume yet. Upload a PDF or paste the text above." />
      )}
      {resume && (
        <section className="bg-card rounded-xl border p-4 shadow-sm md:p-6">
          <h2 className="font-semibold break-words">{resume.fileName ?? 'Pasted text'}</h2>
          <p className="text-muted-foreground mb-4 text-sm">
            Added {formatDate(resume.createdAt)}. This is the text the AI reads.
          </p>
          <p
            tabIndex={0}
            role="region"
            aria-label="Resume text"
            className="bg-muted/50 focus-visible:ring-ring max-h-[60vh] overflow-y-auto rounded-lg border p-4 text-sm leading-relaxed break-words whitespace-pre-wrap outline-none focus-visible:ring-2"
          >
            {resume.text}
          </p>
        </section>
      )}
    </div>
  );
}
