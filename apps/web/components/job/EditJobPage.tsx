'use client';

import { useRouter } from 'next/navigation';
import { updateJobSchema } from '@jobpilot/shared';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/common/ErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { useJob, useUpdateJob } from '@/hooks/useJobs';
import { errorMessage } from '@/lib/api-client';
import { JobForm } from './JobForm';

export function EditJobPage({ id }: { id: string }) {
  const router = useRouter();
  const { data: job, error, refetch } = useJob(id);
  const update = useUpdateJob(id);
  const back = () => router.push(`/jobs/${id}`);

  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <PageHeader title="Edit job" />
      {!job && error && <ErrorState error={error} onRetry={() => void refetch()} />}
      {!job && !error && <Skeleton className="h-96 w-full" />}
      {job && (
        <JobForm
          job={job}
          pending={update.isPending}
          onCancel={back}
          onSubmit={(input) =>
            update.mutate(updateJobSchema.parse(input), {
              onSuccess: () => {
                toast.success('Changes saved', {
                  description:
                    input.description !== job.description
                      ? 'Re-analyze the job to update its match score.'
                      : undefined,
                });
                back();
              },
              onError: (e) => toast.error(errorMessage(e)),
            })
          }
        />
      )}
    </div>
  );
}
