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
        <h1 className="text-4xl leading-tight font-normal tracking-[-0.02em] md:text-5xl">
          {title}
        </h1>
        {description && <p className="text-muted-foreground text-pretty">{description}</p>}
      </div>
      {children}
    </div>
  );
}
