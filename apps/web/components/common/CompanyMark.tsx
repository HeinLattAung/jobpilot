import { cn } from '@/lib/utils';

/** Stable hue per company, from blue through violet to pink, so it keeps its colour everywhere. */
function companyHue(company: string): number {
  let hash = 0;
  for (const char of company) hash = (hash * 31 + char.charCodeAt(0)) % 130;
  return 225 + hash;
}

/** The company's first letter on a quiet tint. */
export function CompanyMark({ company, className }: { company: string; className?: string }) {
  return (
    <span
      className={cn(
        'bg-[oklch(0.91_0.05_var(--hue))] text-[oklch(0.38_0.14_var(--hue))] dark:bg-[oklch(0.34_0.11_var(--hue))] dark:text-[oklch(0.93_0.04_var(--hue))]',
        'flex size-6 shrink-0 items-center justify-center rounded-md text-xs font-semibold',
        className,
      )}
      style={{ '--hue': companyHue(company) } as React.CSSProperties}
      aria-hidden
    >
      {company.charAt(0).toUpperCase()}
    </span>
  );
}
