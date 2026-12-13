'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { JOB_STATUSES, type JobDetail, type JobStatus } from '@jobpilot/shared';
import { ArrowLeft, Banknote, Ellipsis, ExternalLink, MapPin, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useDeleteJob } from '@/hooks/useJobs';
import { useMoveJob } from '@/hooks/useMoveJob';
import { errorMessage } from '@/lib/api-client';
import { STATUS_LABELS } from '@/lib/format';

export function JobHeader({ job }: { job: JobDetail }) {
  const router = useRouter();
  const move = useMoveJob();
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
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight break-words">{job.title}</h1>
          <p className="text-muted-foreground break-words">{job.company}</p>
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={job.status}
            onValueChange={(status) => move(job, { status: status as JobStatus })}
          >
            <SelectTrigger aria-label="Status" className="bg-card w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {JOB_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {STATUS_LABELS[status]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
