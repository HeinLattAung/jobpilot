import { cn } from '@/lib/utils';

/** Stable hue per company, so a company keeps its colour everywhere. */
function companyHue(company: string): number {
  let hash = 0;
  for (const char of company) hash = (hash * 31 + char.charCodeAt(0)) % 360;
  return hash;
}

/** The company's first letter on a quiet tint. */
export function CompanyMark({ company, className }: { company: string; className?: string }) {
  const hue = companyHue(company);
  return (
    <span
      className={cn(
        'flex size-6 shrink-0 items-center justify-center rounded-md text-xs font-semibold',
        className,
      )}
      style={{ backgroundColor: `oklch(0.9 0.05 ${hue})`, color: `oklch(0.36 0.09 ${hue})` }}
      aria-hidden
    >
      {company.charAt(0).toUpperCase()}
    </span>
  );
}
