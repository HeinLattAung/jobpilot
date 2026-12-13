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
    <section
      className={cn(
        'bg-card min-w-0 rounded-2xl border dark:border-transparent p-4 md:p-6',
        className,
      )}
    >
      <h2 className="mb-5 text-xl font-normal tracking-[-0.01em]">{title}</h2>
      {children}
    </section>
  );
}
