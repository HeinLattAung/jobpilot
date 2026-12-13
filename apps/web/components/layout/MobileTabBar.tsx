'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { MAIN_NAV } from './nav';

export function MobileTabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="glass bg-background/85! backdrop-blur-xl text-frame-foreground fixed! inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 grid grid-cols-4 gap-1 p-1.5 md:hidden"
    >
      {MAIN_NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'focus-visible:ring-ring flex flex-col items-center gap-1 rounded-[1.375rem] py-2 text-xs outline-none focus-visible:ring-2',
              active
                ? 'bg-brand text-white shadow-[0_10px_28px_-10px_var(--brand)]'
                : 'text-frame-muted',
            )}
          >
            <Icon className="size-5" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
