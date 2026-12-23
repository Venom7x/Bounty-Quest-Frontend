import {
  BarChart3,
  Calendar,
  CalendarRange,
  CheckSquare,
  Flame,
  History,
  LayoutDashboard,
  Settings,
  ShieldAlert,
  Swords,
  Trophy,
  User,
} from 'lucide-react';

export const SIDEBAR_NAV_ITEMS = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'My Quests', path: '/quests', icon: Swords },
  { label: 'Daily Quests', path: '/quests/daily', icon: Flame },
  { label: 'Negative Habits', path: '/habits', icon: ShieldAlert },
  { label: 'Weekly Quests', path: '/quests/weekly', icon: CalendarRange },
  { label: 'Calendar', path: '/calendar', icon: Calendar },
  { label: 'Achievements', path: '/achievements', icon: Trophy },
  { label: 'Statistics', path: '/analytics', icon: BarChart3 },
  { label: 'XP History', path: '/xp-history', icon: History },
  { label: 'Profile', path: '/profile', icon: User },
  { label: 'Settings', path: '/settings', icon: Settings },
];

export const POSITIVE_QUESTS_LINK = {
  label: 'Positive Quests',
  path: '/quests/positive',
  icon: CheckSquare,
};