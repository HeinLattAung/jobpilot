import { Skeleton } from '@/components/ui/skeleton';

export function AnalysisSkeleton() {
  return (
    <div className="grid gap-6" aria-hidden>
      <div className="flex items-center gap-5">
        <Skeleton className="size-32 shrink-0 rounded-full" />
        <div className="grid flex-1 gap-2">
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-4 w-full max-w-40" />
        </div>
      </div>
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-28 w-full" />
    </div>
  );
}
