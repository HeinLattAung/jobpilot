'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from '@/components/common/Logo';
import { cn } from '@/lib/utils';
import { MAIN_NAV, SETTINGS_NAV } from './nav';

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="bg-card sticky top-0 hidden h-dvh w-56 shrink-0 flex-col gap-6 border-r p-4 md:flex">
      <div className="px-2 pt-1">
        <Logo href="/board" />
      </div>
      <nav aria-label="Main" className="grid gap-1">
        {[...MAIN_NAV, SETTINGS_NAV].map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'focus-visible:ring-ring flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium outline-none focus-visible:ring-2',
                active
                  ? 'bg-accent text-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
