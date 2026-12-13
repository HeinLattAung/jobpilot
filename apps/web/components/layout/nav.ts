import {
  CalendarDays,
  ChartColumn,
  CirclePlus,
  FileText,
  Kanban,
  Search,
  Settings,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/** In the sidebar. */
export const MAIN_NAV: NavItem[] = [
  { href: '/board', label: 'Board', icon: Kanban },
  { href: '/dashboard', label: 'Dashboard', icon: ChartColumn },
  { href: '/calendar', label: 'Calendar', icon: CalendarDays },
  { href: '/find-jobs', label: 'Find jobs', icon: Search },
  { href: '/jobs/new', label: 'Add job', icon: CirclePlus },
  { href: '/resume', label: 'Resume', icon: FileText },
];

/** The mobile tab bar has room for five; the board and Find jobs have their own "Add job". */
export const MOBILE_NAV = MAIN_NAV.filter(({ href }) => href !== '/jobs/new');

export const SETTINGS_NAV: NavItem = { href: '/settings', label: 'Settings', icon: Settings };
