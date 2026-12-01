export interface BottomNavItem {
  id: string;
  label: string;
  icon: string;
  path: string;
}

export const bottomNavItems: BottomNavItem[] = [
  {
    id: 'notebook',
    label: 'Блокнот',
    icon: 'https://api.iconify.design/lucide:notebook.svg',
    path: '/notes',
  },
];