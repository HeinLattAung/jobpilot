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
    <aside className="bg-frame text-frame-foreground sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-6 border-r border-white/10 p-4 md:flex">
      <div className="px-2 pt-1">
        <Logo href="/board" />
      </div>
      <button
        type="button"
        onClick={openPalette}
        aria-keyshortcuts="Meta+K Control+K"
        className="bg-frame-raised text-frame-muted hover:text-frame-foreground focus-visible:ring-frame-accent flex h-10 items-center gap-3 rounded-lg px-3 text-sm outline-none focus-visible:ring-2"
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
                'focus-visible:ring-frame-accent flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium outline-none focus-visible:ring-2',
                active
                  ? 'bg-frame-raised text-frame-foreground'
                  : 'text-frame-muted hover:text-frame-foreground',
              )}
            >
              <Icon className={cn('size-4', active && 'text-frame-accent')} aria-hidden />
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
