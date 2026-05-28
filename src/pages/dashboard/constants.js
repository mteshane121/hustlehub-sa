import {
  Bell,
  CalendarDays,
  House,
  Info,
  ShieldCheck,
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
  { label: 'Community Reports', path: '/community-reports', Icon: ShieldCheck },
  { label: 'Support', path: '/support', Icon: Bell },
  { label: 'About', path: '/about', Icon: Info },
];

export const QUICK_ACTIONS = [
  { label: 'Notices', path: '/notices', Icon: Bell },
  { label: 'Calendar', path: '/calendar', Icon: CalendarDays },
  { label: 'Community Reports', path: '/community-reports', Icon: ShieldCheck },
  { label: 'Support', path: '/support', Icon: Bell },
];

export const MAP_STYLE_OPTIONS = [
  { label: 'Standard', value: 'standard' },
  { label: 'Satellite', value: 'satellite' },
];
