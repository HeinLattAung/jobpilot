'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { useCreateJob, useJobs } from '@/hooks/useJobs';
import { errorMessage } from '@/lib/api-client';
import { forgetPage, keptPage } from '@/lib/saved-page';
import { JobForm } from './JobForm';
import { SaveButtonPanel } from './SaveButtonPanel';

export function NewJobPage() {
  const router = useRouter();
  const create = useCreateJob();
  const fromPage = useSearchParams().get('from') === 'page';
  const [kept] = useState(() => (fromPage ? keptPage() : null));
  const page = fromPage ? kept : null;

  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <PageHeader
        title="Add job"
        description={
          page
            ? 'Check the details, then add the job. Your match score is ready a few seconds later.'
            : 'Paste the whole job post. Your match score is ready a few seconds later.'
        }
      />
      {page && <PageNotes url={page.url ?? ''} hasText={page.description !== ''} />}
      <JobForm
        // The sidebar's "Add job" starts with an empty form.
        key={String(fromPage)}
        initial={page ?? undefined}
        // Keep the button disabled until the next page is there, so a job is not added twice.
        pending={create.isPending || create.isSuccess}
        onCancel={() => {
          forgetPage();
          router.push('/board');
        }}
        onSubmit={(input) =>
          create.mutate(input, {
            onSuccess: (job) => {
              forgetPage();
              toast.success('Job added');
              // Replace, so "back" does not return to the filled-in form.
              router.replace(`/jobs/${job.id}`);
            },
            onError: (error) => toast.error(errorMessage(error)),
          })
        }
      />
      {!page && <SaveButtonPanel />}
    </div>
  );
}

function PageNotes({ url, hasText }: { url: string; hasText: boolean }) {
  const { data: jobs } = useJobs();
  const saved = url ? jobs?.find((job) => job.url === url) : undefined;
  if (saved) {
    return (
      <p role="status" className="bg-accent rounded-xl px-4 py-3">
        This job is already on your board.{' '}
        <Link href={`/jobs/${saved.id}`} className="underline underline-offset-4">
          Open saved job
        </Link>
      </p>
    );
  }
  if (hasText) return null;
  return (
    <p role="status" className="bg-accent rounded-xl px-4 py-3">
      No text was selected on the job page. Copy the job text there and paste it into &quot;Job
      description&quot;. Next time, select it before you click the bookmark.
    </p>
  );
}
