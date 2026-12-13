import { cn } from '@/lib/utils';

/** A titled surface for one subject. */
export function Panel({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn('bg-card min-w-0 rounded-2xl border p-4 md:p-6', className)}>
      <h2 className="mb-4 text-lg font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}
