'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import type { FoundJob } from '@jobpilot/shared';
import { Check, ChevronDown, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { CompanyMark } from '@/components/common/CompanyMark';
import { SubmitButton } from '@/components/common/SubmitButton';
import { JobDescription } from '@/components/job/JobDescription';
import { Button } from '@/components/ui/button';
import { useCreateJob, useJobs } from '@/hooks/useJobs';
import { errorMessage } from '@/lib/api-client';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';

export function FoundJobItem({ job }: { job: FoundJob }) {
  const { data: jobs, isPending } = useJobs();
  const create = useCreateJob();
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const savedId = create.data?.id ?? jobs?.find(({ url }) => url === job.url)?.id;

  const save = () =>
    create.mutate(
      {
        company: job.company,
        title: job.title,
        description: job.description,
        url: job.url,
        location: job.location,
        salary: job.salary,
      },
      {
        onSuccess: () => toast.success('Saved to your board'),
        onError: (error) => toast.error(errorMessage(error)),
      },
    );

  return (
    <li className="grid grid-cols-[minmax(0,1fr)] gap-4 py-5">
      <div className="flex flex-wrap items-start gap-x-6 gap-y-4">
        <CompanyMark company={job.company} className="mt-0.5 -mr-2 size-9 rounded-xl text-base" />
        <div className="grid min-w-0 flex-1 basis-60 gap-1">
          <h3 className="text-lg leading-snug break-words">{job.title}</h3>
          <p className="break-words">{job.company}</p>
          <p className="text-muted-foreground text-sm break-words">{job.location}</p>
          {job.salary && <p className="text-muted-foreground text-sm">{job.salary}</p>}
          <p className="text-muted-foreground text-sm">
            {job.postedAt && `Posted ${formatDate(job.postedAt)} on `}
            <a
              href={job.url}
              target="_blank"
              rel="noopener"
              className="text-foreground focus-visible:ring-ring inline-flex items-center gap-1 rounded underline underline-offset-4 outline-none focus-visible:ring-2"
            >
              {job.source === 'Company sites' ? 'the company site' : job.source}
              <ExternalLink className="size-3.5" aria-hidden />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            aria-expanded={open}
            aria-controls={detailsId}
            aria-label={`Details of ${job.title}`}
            onClick={() => setOpen(!open)}
          >
            Details
            <ChevronDown className={cn('transition-transform', open && 'rotate-180')} aria-hidden />
          </Button>
          {savedId ? (
            <Button variant="outline" asChild>
              <Link href={`/jobs/${savedId}`}>
                <Check aria-hidden /> Open saved job
              </Link>
            </Button>
          ) : (
            <SubmitButton
              type="button"
              pending={create.isPending}
              disabled={isPending}
              aria-label={`Save ${job.title}`}
              onClick={save}
            >
              Save
            </SubmitButton>
          )}
        </div>
      </div>
      <div id={detailsId} hidden={!open} className="bg-muted/50 rounded-2xl p-5">
        {open && <JobDescription text={job.description} />}
      </div>
    </li>
  );
}
