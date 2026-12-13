import type { Metadata } from 'next';
import { JobPage } from '@/components/job/JobPage';

export const metadata: Metadata = { title: 'Job' };

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string | string[] }>;
}

export default async function Page({ params, searchParams }: PageProps) {
  const { tab } = await searchParams;
  return <JobPage id={(await params).id} tab={typeof tab === 'string' ? tab : undefined} />;
}
