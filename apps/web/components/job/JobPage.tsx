'use client';

import { useState } from 'react';
import { AnalysisPanel } from '@/components/analysis/AnalysisPanel';
import { ErrorState } from '@/components/common/ErrorState';
import { CoverLetterTab } from '@/components/cover-letter/CoverLetterTab';
import { EmailTab, type EmailDraft } from '@/components/email/EmailTab';
import { InterviewTab, type Drafts } from '@/components/interview/InterviewTab';
import { ResumeTab } from '@/components/resume-review/ResumeTab';
import { PlanTab } from '@/components/tasks/PlanTab';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useJob } from '@/hooks/useJobs';
import { JobDescription } from './JobDescription';
import { HistoryTab } from './HistoryTab';
import { JobHeader } from './JobHeader';
import { NotesTab } from './NotesTab';

const JOB_TABS = [
  'description',
  'plan',
  'resume',
  'cover-letter',
  'email',
  'interview',
  'notes',
  'history',
];

/** `tab` is the tab to open first, from the link. */
export function JobPage({ id, tab }: { id: string; tab?: string }) {
  const [resumeLines, setResumeLines] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Drafts>({});
  const [email, setEmail] = useState<EmailDraft>({});
  const { data: job, error, refetch } = useJob(id);
  if (!job) {
    return error ? (
      <ErrorState error={error} onRetry={() => void refetch()} />
    ) : (
      <div className="mx-auto grid max-w-7xl gap-6" aria-busy aria-label="Loading">
        <Skeleton className="h-16 w-80 max-w-full" />
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-6">
      <JobHeader job={job} />
      {/* The match comes first when reading; on wide screens it stands on the right. */}
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="lg:order-last">
          <AnalysisPanel jobId={id} />
        </div>
        <Tabs
          defaultValue={tab && JOB_TABS.includes(tab) ? tab : 'description'}
          className="glass min-w-0 gap-0"
        >
          <div className="overflow-x-auto overflow-y-hidden border-b px-3 md:px-5">
            <TabsList variant="line" className="h-12! gap-3">
              <TabsTrigger value="description">Description</TabsTrigger>
              <TabsTrigger value="plan">Plan</TabsTrigger>
              <TabsTrigger value="resume">Resume</TabsTrigger>
              <TabsTrigger value="cover-letter">Cover letter</TabsTrigger>
              <TabsTrigger value="email">Email</TabsTrigger>
              <TabsTrigger value="interview">Interview</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>
          </div>
          <div className="p-4 md:p-6">
            <TabsContent value="description">
              <JobDescription text={job.description} />
            </TabsContent>
            <TabsContent value="plan">
              <PlanTab jobId={id} />
            </TabsContent>
            <TabsContent value="resume">
              <ResumeTab jobId={id} selected={resumeLines} onSelectedChange={setResumeLines} />
            </TabsContent>
            <TabsContent value="cover-letter">
              <CoverLetterTab jobId={id} />
            </TabsContent>
            <TabsContent value="email">
              <EmailTab job={job} draft={email} onDraftChange={setEmail} />
            </TabsContent>
            <TabsContent value="interview">
              <InterviewTab jobId={id} drafts={drafts} onDraftsChange={setDrafts} />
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
    </div>
  );
}
