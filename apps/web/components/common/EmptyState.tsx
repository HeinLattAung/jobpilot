import type { LucideIcon } from 'lucide-react';
import { Glass } from './Glass';

interface EmptyStateProps {
  icon: LucideIcon;
  text: string;
  /** The primary action, usually a button or link. */
  action?: React.ReactNode;
}

export function EmptyState({ icon: Icon, text, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-5 px-6 py-14 text-center">
      <span className="relative grid size-28 place-items-center">
        <Glass shape="drop3" className="absolute inset-0" />
        <Icon className="relative size-7 text-white" strokeWidth={1.5} aria-hidden />
      </span>
      <p className="text-muted-foreground max-w-sm text-[0.9375rem] text-pretty">{text}</p>
      {action}
    </div>
  );
}
