'use client';

import Link from 'next/link';
import type { Stats } from '@jobpilot/shared';
import { ChartColumn } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Glass } from '@/components/common/Glass';
import { PageHeader } from '@/components/common/PageHeader';
import { Panel } from '@/components/common/Panel';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useJobs } from '@/hooks/useJobs';
import { useResume } from '@/hooks/useResume';
import { useStats } from '@/hooks/useStats';
import { NextSteps } from './NextSteps';
import { StageCounts } from './StageCounts';
import { StatCard } from './StatCard';
import { TopMissingSkills } from './TopMissingSkills';
import { WeeklyChart } from './WeeklyChart';

export function DashboardPage() {
  const { data: stats, error, refetch } = useStats();

  const content = () => {
    if (stats?.totalJobs === 0) {
      return (
        <EmptyState
          icon={ChartColumn}
          text="Your progress shows up here once you add a job."
          action={
            <Button asChild>
              <Link href="/jobs/new">Add job</Link>
            </Button>
          }
        />
      );
    }
    if (stats) return <Dashboard stats={stats} />;
    if (error) return <ErrorState error={error} onRetry={() => void refetch()} />;
    return (
      <div className="grid gap-4" aria-busy aria-label="Loading">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4].map((key) => (
            <Skeleton key={key} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-6">
      <div className="relative isolate dark:md:pt-10 dark:md:pb-8">
        <Glass
          shape="wave"
          className="absolute -top-8 right-0 -z-10 hidden h-44 w-3/5 [mask-image:linear-gradient(to_right,transparent,#000_45%,#000_75%,transparent)] object-cover dark:md:block"
          priority
        />
        <PageHeader title="Dashboard" />
      </div>
      {content()}
    </div>
  );
}

function Dashboard({ stats }: { stats: Stats }) {
  const { data: jobs } = useJobs();
  const { data: resume } = useResume();
  return (
    <div className="grid gap-6">
      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <Panel title="What to do next">
          {jobs && resume !== undefined ? (
            <NextSteps jobs={jobs} hasResume={!!resume} />
          ) : (
            <Skeleton className="h-56" />
          )}
        </Panel>
        <Panel title="Where your jobs are">
          {jobs ? <StageCounts jobs={jobs} /> : <Skeleton className="h-40" />}
        </Panel>
      </div>
      {/* The gaps show the border colour, which draws the lines between the numbers. */}
      <dl className="bg-border dark:bg-background grid grid-cols-2 gap-px overflow-hidden rounded-2xl border lg:grid-cols-4 dark:border-transparent">
        <StatCard label="Total jobs" value={stats.totalJobs} hint="On your board" />
        <StatCard label="Applied this week" value={stats.appliedThisWeek} hint="Since Monday" />
        <StatCard label="Interviews" value={stats.interviews} hint="In progress now" />
        <StatCard
          label="Interview rate"
          value={stats.interviewRate === null ? '–' : `${stats.interviewRate}%`}
          hint="Of jobs you applied for"
        />
      </dl>
      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <Panel title="Applications per week">
          <WeeklyChart weekly={stats.weekly} />
        </Panel>
        <Panel title="Skills to learn next">
          <TopMissingSkills skills={stats.topMissingSkills} />
        </Panel>
      </div>
    </div>
  );
}
