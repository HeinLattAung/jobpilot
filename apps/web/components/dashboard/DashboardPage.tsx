'use client';

import Link from 'next/link';
import type { Stats } from '@jobpilot/shared';
import { ChartColumn } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useStats } from '@/hooks/useStats';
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
    <div className="mx-auto grid max-w-6xl gap-5">
      <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
      {content()}
    </div>
  );
}

function Dashboard({ stats }: { stats: Stats }) {
  return (
    <div className="grid gap-4">
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total jobs" value={stats.totalJobs} />
        <StatCard label="Applied this week" value={stats.appliedThisWeek} />
        <StatCard label="Interviews" value={stats.interviews} hint="In the Interview column now" />
        <StatCard
          label="Interview rate"
          value={stats.interviewRate === null ? '–' : `${stats.interviewRate}%`}
          hint="Of the jobs you applied for"
        />
      </dl>
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <section className="bg-card min-w-0 rounded-xl border p-4 shadow-sm md:p-6">
          <h2 className="mb-4 font-semibold">Applications per week</h2>
          <WeeklyChart weekly={stats.weekly} />
        </section>
        <section className="bg-card min-w-0 rounded-xl border p-4 shadow-sm md:p-6">
          <h2 className="mb-4 font-semibold">Top missing skills to learn next</h2>
          <TopMissingSkills skills={stats.topMissingSkills} />
        </section>
      </div>
    </div>
  );
}
