'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useCreateJob } from '@/hooks/useJobs';
import { errorMessage } from '@/lib/api-client';
import { JobForm } from './JobForm';

export function NewJobPage() {
  const router = useRouter();
  const create = useCreateJob();
  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Add job</h1>
      <JobForm
        // Keep the button disabled until the next page is there, so a job is not added twice.
        pending={create.isPending || create.isSuccess}
        onCancel={() => router.push('/board')}
        onSubmit={(input) =>
          create.mutate(input, {
            onSuccess: (job) => {
              toast.success('Job added');
              // Replace, so "back" does not return to the filled-in form.
              router.replace(`/jobs/${job.id}`);
            },
            onError: (error) => toast.error(errorMessage(error)),
          })
        }
      />
    </div>
  );
}
