interface PageHeaderProps {
  title: string;
  description?: string;
  /** Buttons on the right. */
  children?: React.ReactNode;
}

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="grid gap-1">
        <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-muted-foreground text-pretty">{description}</p>}
      </div>
      {children}
    </div>
  );
}
