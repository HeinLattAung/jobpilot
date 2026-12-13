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
    <section className={cn('glass min-w-0 p-5 md:p-7', className)}>
      <h2 className="mb-5 text-2xl font-normal tracking-[-0.01em]">{title}</h2>
      {children}
    </section>
  );
}
