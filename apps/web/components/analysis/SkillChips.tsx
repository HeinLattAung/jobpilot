import { Check, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

const VARIANTS = {
  matched: { icon: Check, className: 'bg-success/10 border-success/30', iconClass: 'text-success' },
  missing: { icon: Minus, className: 'bg-warning/10 border-warning/40', iconClass: 'text-warning' },
  neutral: { icon: null, className: 'bg-muted', iconClass: '' },
} as const;

interface SkillChipsProps {
  title: string;
  skills: string[];
  variant: keyof typeof VARIANTS;
  emptyText: string;
}

export function SkillChips({ title, skills, variant, emptyText }: SkillChipsProps) {
  const { icon: Icon, className, iconClass } = VARIANTS[variant];
  return (
    <section>
      <h3 className="mb-2 text-sm font-medium">{title}</h3>
      {skills.length === 0 ? (
        <p className="text-muted-foreground text-sm">{emptyText}</p>
      ) : (
        <ul className="flex flex-wrap gap-1.5">
          {skills.map((skill) => (
            <li
              key={skill}
              className={cn(
                'flex items-center gap-1 rounded-md border px-2 py-0.5 text-sm break-words',
                className,
              )}
            >
              {Icon && <Icon className={cn('size-3.5 shrink-0', iconClass)} aria-hidden />}
              {skill}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
