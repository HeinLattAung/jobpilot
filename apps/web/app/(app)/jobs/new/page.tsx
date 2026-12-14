import { Suspense } from 'react';
import type { Metadata } from 'next';
import { NewJobPage } from '@/components/job/NewJobPage';

export const metadata: Metadata = { title: 'Add job' };

export default function Page() {
  return (
    <Suspense>
      <NewJobPage />
    </Suspense>
  );
}
