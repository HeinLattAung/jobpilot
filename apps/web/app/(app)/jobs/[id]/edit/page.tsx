import type { Metadata } from 'next';
import { EditJobPage } from '@/components/job/EditJobPage';

export const metadata: Metadata = { title: 'Edit job' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <EditJobPage id={(await params).id} />;
}
