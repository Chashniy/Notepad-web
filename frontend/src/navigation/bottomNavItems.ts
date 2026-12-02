import { NotebookPen, type LucideIcon } from 'lucide-react';

export interface BottomNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  path: string;
}

export const bottomNavItems: BottomNavItem[] = [
  {
    id: 'notebook',
    label: 'Блокнот',
    icon: NotebookPen,
    path: '/notes',
  },
];