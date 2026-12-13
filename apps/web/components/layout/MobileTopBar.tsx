'use client';

import { Search } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { AccountMenu } from './AccountMenu';
import { useOpenPalette } from './CommandPalette';

/** On phones this replaces the sidebar's logo, search and account menu. */
export function MobileTopBar() {
  const openPalette = useOpenPalette();
  return (
    <header className="bg-background/60 text-frame-foreground sticky top-0 z-30 flex items-center gap-1 backdrop-blur-xl py-1.5 pr-2 pl-4 md:hidden">
      <Logo href="/board" />
      <button
        type="button"
        onClick={openPalette}
        aria-label="Search"
        className="focus-visible:ring-frame-accent ml-auto grid size-11 place-items-center rounded-lg outline-none focus-visible:ring-2"
      >
        <Search className="size-5" aria-hidden />
      </button>
      <AccountMenu compact />
    </header>
  );
}
