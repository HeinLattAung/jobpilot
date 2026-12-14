'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { keepPage, NEW_JOB_FROM_PAGE } from '@/lib/saved-page';

/** The "Save to JobPilot" bookmark opens this page, which goes straight on to the form. */
export default function SavePage() {
  const router = useRouter();
  useEffect(() => {
    if (window.location.hash) keepPage(window.location.hash);
    router.replace(NEW_JOB_FROM_PAGE);
  }, [router]);
  return (
    <main aria-busy className="text-muted-foreground grid min-h-dvh place-items-center p-6">
      Opening the job…
    </main>
  );
}
