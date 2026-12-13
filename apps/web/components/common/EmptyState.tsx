import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  text: string;
  /** The primary action, usually a button or link. */
  action?: React.ReactNode;
}

export function EmptyState({ icon: Icon, text, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed px-6 py-16 text-center">
      <Icon className="text-muted-foreground size-8" strokeWidth={1.5} aria-hidden />
      <p className="text-muted-foreground max-w-sm text-sm">{text}</p>
      {action}
    </div>
  );
}
