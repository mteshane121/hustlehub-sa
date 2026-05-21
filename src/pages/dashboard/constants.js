import {
  Bell,
  CalendarDays,
  House,
  Info,
  Navigation,
  ShieldCheck,
  Zap,
} from 'lucide-react';

export const DAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const DRAWER_ITEMS = [
  { label: 'Home', path: '/dashboard', Icon: House },
  { label: 'Notices', path: '/notices', Icon: Bell },
  { label: 'Calendar', path: '/calendar', Icon: CalendarDays },
  { label: 'Maps', path: '/maps', Icon: Navigation },
  { label: 'Stats & History', path: '/stats', Icon: Zap },
  { label: 'Community Reports', path: '/community-reports', Icon: ShieldCheck },
  { label: 'Support', path: '/support', Icon: Bell },
  { label: 'About', path: '/about', Icon: Info },
];

export const QUICK_ACTIONS = [
  { label: 'Notices', path: '/notices', Icon: Bell },
  { label: 'Calendar', path: '/calendar', Icon: CalendarDays },
  { label: 'Maps', path: '/maps', Icon: Navigation, state: { showInterstitial: true } },
  { label: 'Stats', path: '/stats', Icon: Zap, state: { showInterstitial: true } },
];

export const MAP_STYLE_OPTIONS = [
  { label: 'Standard', value: 'standard' },
  { label: 'Satellite', value: 'satellite' },
];

