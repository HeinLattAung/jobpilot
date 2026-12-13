import { Skeleton } from '@/components/ui/skeleton';

export function AnalysisSkeleton() {
  return (
    <div className="flex flex-col gap-6 sm:flex-row" aria-hidden>
      <Skeleton className="size-36 shrink-0 self-center rounded-full sm:self-start" />
      <div className="grid flex-1 content-start gap-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-7 w-full max-w-md" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-7 w-2/3 max-w-sm" />
        <Skeleton className="h-16 w-full max-w-prose" />
      </div>
    </div>
  );
}
