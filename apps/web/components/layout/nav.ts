import { ChartColumn, CirclePlus, FileText, Kanban, Settings, type LucideIcon } from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/** In the sidebar and in the mobile tab bar. */
export const MAIN_NAV: NavItem[] = [
  { href: '/board', label: 'Board', icon: Kanban },
  { href: '/dashboard', label: 'Dashboard', icon: ChartColumn },
  { href: '/jobs/new', label: 'Add job', icon: CirclePlus },
  { href: '/resume', label: 'Resume', icon: FileText },
];

export const SETTINGS_NAV: NavItem = { href: '/settings', label: 'Settings', icon: Settings };
