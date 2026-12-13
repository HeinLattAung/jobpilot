import { Glass } from './Glass';

/** Every page title is rendered in glass letters. */
const TITLES = {
  Board: 'title-board',
  Calendar: 'title-calendar',
  Dashboard: 'title-dashboard',
  'Find jobs': 'title-find-jobs',
  Resume: 'title-resume',
  Settings: 'title-settings',
  'Add job': 'title-add-job',
  'Edit job': 'title-edit-job',
} as const;

interface PageHeaderProps {
  title: keyof typeof TITLES;
  description?: string;
  /** Buttons on the right. */
  children?: React.ReactNode;
}

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="grid gap-1">
        <h1>
          <span className="sr-only">{title}</span>
          {/* The picture keeps room for a "g" below the line; the margin takes most of it back. */}
          <Glass shape={TITLES[title]} priority className="-mb-2 h-16 w-auto md:-mb-3 md:h-24" />
        </h1>
        {description && <p className="text-muted-foreground mt-3 text-pretty">{description}</p>}
      </div>
      {children}
    </div>
  );
}
