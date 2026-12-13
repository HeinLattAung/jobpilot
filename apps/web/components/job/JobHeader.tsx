'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { JobStatus, type JobDetail } from '@jobpilot/shared';
import {
  ArrowLeft,
  Banknote,
  Ellipsis,
  ExternalLink,
  Mail,
  MapPin,
  Pencil,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { CompanyMark } from '@/components/common/CompanyMark';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useDeleteJob } from '@/hooks/useJobs';
import { errorMessage } from '@/lib/api-client';
import { gmailRepliesUrl } from '@/lib/gmail';
import { RouteStepper } from './RouteStepper';

export function JobHeader({ job }: { job: JobDetail }) {
  const router = useRouter();
  const deleteJob = useDeleteJob(job.id);
  const [confirming, setConfirming] = useState(false);

  const remove = () =>
    deleteJob.mutate(undefined, {
      onSuccess: () => {
        toast.success('Job deleted');
        router.push('/board');
      },
      onError: (error) => toast.error(errorMessage(error)),
    });

  return (
    <header className="grid gap-3">
      <Link
        href="/board"
        className="text-muted-foreground hover:text-foreground flex w-fit items-center gap-1.5 text-sm"
      >
        <ArrowLeft className="size-4" aria-hidden /> Back to board
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <CompanyMark company={job.company} className="mt-1 size-12 rounded-xl text-xl" />
          <div className="min-w-0">
            <h1 className="text-3xl leading-tight font-normal tracking-[-0.02em] md:text-[2.75rem] break-words">
              {job.title}
            </h1>
            <p className="text-muted-foreground break-words">{job.company}</p>
          </div>
        </div>
        {job.status !== JobStatus.SAVED && (
          <Button variant="outline" className="order-last w-full sm:order-none sm:w-auto" asChild>
            <a href={gmailRepliesUrl(job)} target="_blank" rel="noopener noreferrer">
              <Mail aria-hidden /> Check replies in Gmail
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </Button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" aria-label="More actions">
              <Ellipsis aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/jobs/${job.id}/edit`}>
                <Pencil aria-hidden /> Edit
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onSelect={() => setConfirming(true)}>
              <Trash2 aria-hidden /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {(job.location || job.salary || job.url) && (
        <ul className="text-muted-foreground flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {job.location && (
            <li className="flex items-center gap-1.5">
              <MapPin className="size-4" aria-hidden /> {job.location}
            </li>
          )}
          {job.salary && (
            <li className="flex items-center gap-1.5">
              <Banknote className="size-4" aria-hidden /> {job.salary}
            </li>
          )}
          {job.url && (
            <li>
              <a
                href={job.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary flex items-center gap-1.5 hover:underline"
              >
                <ExternalLink className="size-4" aria-hidden /> Job post
              </a>
            </li>
          )}
        </ul>
      )}
      <div className="mt-4">
        <RouteStepper job={job} />
      </div>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Delete this job?"
        description="Its analysis, cover letter, notes and history are deleted too. This cannot be undone."
        confirmLabel="Delete job"
        onConfirm={remove}
      />
    </header>
  );
}
