'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { cn } from '@/lib/utils';
import { AccountMenu } from './AccountMenu';
import { useOpenPalette } from './CommandPalette';
import { MAIN_NAV, SETTINGS_NAV } from './nav';

export function Sidebar() {
  const pathname = usePathname();
  const openPalette = useOpenPalette();
  return (
    <aside className="glass text-frame-foreground sticky! top-4 my-4 ml-4 hidden h-[calc(100dvh-2rem)] w-60 shrink-0 flex-col gap-6 p-4 md:flex">
      <div className="px-2 pt-2">
        <Logo href="/board" />
      </div>
      <button
        type="button"
        onClick={openPalette}
        aria-keyshortcuts="Meta+K Control+K"
        className="bg-muted text-frame-muted hover:text-frame-foreground focus-visible:ring-frame-accent flex h-12 items-center gap-3 rounded-2xl px-4 text-[0.9375rem] outline-none focus-visible:ring-2"
      >
        <Search className="size-4" aria-hidden />
        Search
        <kbd className="ml-auto font-sans text-xs" aria-hidden>
          ⌘K
        </kbd>
      </button>
      <nav aria-label="Main" className="grid gap-1">
        {[...MAIN_NAV, SETTINGS_NAV].map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'focus-visible:ring-frame-accent flex h-12 items-center gap-3 rounded-2xl px-4 text-[0.9375rem] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent',
                active
                  ? 'bg-brand text-white shadow-[0_12px_32px_-10px_var(--brand)]'
                  : 'text-frame-muted hover:bg-muted hover:text-frame-foreground',
              )}
            >
              <Icon className="size-4.5" aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto grid">
        <AccountMenu />
      </div>
    </aside>
  );
}
