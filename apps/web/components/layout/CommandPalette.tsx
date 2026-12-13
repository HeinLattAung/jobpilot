'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import { Search } from 'lucide-react';
import { CompanyMark } from '@/components/common/CompanyMark';
import { useJobs } from '@/hooks/useJobs';
import { STATUS_LABELS } from '@/lib/format';
import { MAIN_NAV, SETTINGS_NAV } from './nav';

const PaletteContext = createContext<() => void>(() => undefined);

/** Opens the palette, for a visible search button. */
export const useOpenPalette = () => useContext(PaletteContext);

const ITEM =
  'data-[selected=true]:bg-accent flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm';
const GROUP =
  '[&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium';

/** Every typed word must appear; the library's own fuzzy search finds too much. */
function matches(_value: string, search: string, keywords: string[] = []): number {
  const text = keywords.join(' ').toLowerCase();
  return search
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word))
    ? 1
    : 0;
}

/** Jump to any job or page. Opens with ⌘K or Ctrl+K on every private page. */
export function CommandPaletteProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: jobs = [] } = useJobs();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setOpen((isOpen) => !isOpen);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <PaletteContext value={() => setOpen(true)}>
      {children}
      <Command.Dialog
        open={open}
        onOpenChange={setOpen}
        label="Search jobs and pages"
        filter={matches}
        overlayClassName="fixed inset-0 z-50 bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0"
        contentClassName="bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 fixed top-[12vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-[1.75rem] border shadow-2xl shadow-black/60 dark:bg-popover/75 dark:border-white/15 backdrop-blur-2xl duration-150"
      >
        <div className="flex items-center gap-3 border-b px-5">
          <Search className="text-muted-foreground size-4 shrink-0" aria-hidden />
          <Command.Input
            placeholder="Find a job or page"
            className="placeholder:text-muted-foreground h-14 w-full bg-transparent text-base outline-none"
          />
        </div>
        <Command.List className="max-h-[min(24rem,60vh)] overflow-y-auto p-2">
          <Command.Empty className="text-muted-foreground px-3 py-8 text-center text-sm">
            Nothing found. Try a company name or a job title.
          </Command.Empty>
          <Command.Group heading="Pages" className={GROUP}>
            {[...MAIN_NAV, SETTINGS_NAV].map(({ href, label, icon: Icon }) => (
              <Command.Item
                key={href}
                value={href}
                keywords={[label]}
                onSelect={() => go(href)}
                className={ITEM}
              >
                <Icon className="text-muted-foreground mx-1 size-4" aria-hidden />
                {label}
              </Command.Item>
            ))}
          </Command.Group>
          {jobs.length > 0 && (
            <Command.Group heading="Jobs" className={GROUP}>
              {jobs.map((job) => (
                <Command.Item
                  key={job.id}
                  value={job.id}
                  keywords={[job.title, job.company]}
                  onSelect={() => go(`/jobs/${job.id}`)}
                  className={ITEM}
                >
                  <CompanyMark company={job.company} />
                  <span className="min-w-0 flex-1 truncate">
                    {job.title}
                    <span className="text-muted-foreground"> at {job.company}</span>
                  </span>
                  <span className="text-muted-foreground shrink-0 text-xs">
                    {STATUS_LABELS[job.status]}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>
          )}
        </Command.List>
      </Command.Dialog>
    </PaletteContext>
  );
}
