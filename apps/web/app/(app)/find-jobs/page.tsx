import { Suspense } from 'react';
import type { Metadata } from 'next';
import { FindJobsPage } from '@/components/find-jobs/FindJobsPage';

export const metadata: Metadata = { title: 'Find jobs' };

export default function Page() {
  return (
    <Suspense>
      <FindJobsPage />
    </Suspense>
  );
}
