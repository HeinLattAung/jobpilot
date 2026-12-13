'use client';

import Link from 'next/link';
import { LogOut, Moon, Settings, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { logout } from '@/hooks/useSession';
import { useAuth } from '@/lib/auth-store';

/** On the black frame: the full name in the sidebar, only the initial on a phone. */
export function AccountMenu({ compact = false }: { compact?: boolean }) {
  const { user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === 'dark';
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="hover:bg-frame-raised focus-visible:ring-frame-accent aria-expanded:bg-frame-raised flex min-w-0 items-center gap-3 rounded-lg p-2 text-left outline-none focus-visible:ring-2"
      >
        <span className="bg-frame-accent text-frame flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
          {user?.name.charAt(0).toUpperCase()}
        </span>
        {!compact && (
          <span className="grid min-w-0 text-sm">
            <span className="truncate font-medium">{user?.name}</span>
            <span className="text-frame-muted truncate text-xs">{user?.email}</span>
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={compact ? 'end' : 'start'} className="w-56">
        {compact && (
          <>
            <DropdownMenuLabel className="grid">
              <span className="text-foreground truncate text-sm font-medium">{user?.name}</span>
              <span className="truncate font-normal">{user?.email}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem onSelect={() => setTheme(dark ? 'light' : 'dark')}>
          {dark ? <Sun aria-hidden /> : <Moon aria-hidden />}
          {dark ? 'Use light mode' : 'Use dark mode'}
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/settings">
            <Settings aria-hidden /> Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void logout()}>
          <LogOut aria-hidden /> Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
