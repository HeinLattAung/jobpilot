'use client';

import { AnalysisPanel } from '@/components/analysis/AnalysisPanel';
import { ErrorState } from '@/components/common/ErrorState';
import { CoverLetterTab } from '@/components/cover-letter/CoverLetterTab';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useJob } from '@/hooks/useJobs';
import { HistoryTab } from './HistoryTab';
import { JobHeader } from './JobHeader';
import { NotesTab } from './NotesTab';

export function JobPage({ id }: { id: string }) {
  const { data: job, error, refetch } = useJob(id);
  if (!job) {
    return error ? (
      <ErrorState error={error} onRetry={() => void refetch()} />
    ) : (
      <div className="mx-auto grid max-w-5xl gap-6" aria-busy aria-label="Loading">
        <Skeleton className="h-16 w-80 max-w-full" />
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-6">
      <JobHeader job={job} />
      <AnalysisPanel jobId={id} />
      <Tabs defaultValue="description" className="min-w-0 gap-4">
        <div className="overflow-x-auto overflow-y-hidden">
          <TabsList>
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="cover-letter">Cover letter</TabsTrigger>
            <TabsTrigger value="notes">Notes</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>
        </div>
        <div className="bg-card rounded-xl border p-4 shadow-sm md:p-6">
          <TabsContent value="description">
            <p className="max-w-prose text-sm leading-relaxed break-words whitespace-pre-wrap">
              {job.description}
            </p>
          </TabsContent>
          <TabsContent value="cover-letter">
            <CoverLetterTab jobId={id} />
          </TabsContent>
          {/* Stays mounted, so notes that are still being saved are not lost. */}
          <TabsContent value="notes" forceMount className="data-[state=inactive]:hidden">
            <NotesTab job={job} />
          </TabsContent>
          <TabsContent value="history">
            <HistoryTab history={job.history} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
