export interface NavigationItem {
  readonly label: string;
  readonly path: string;
  readonly icon: string;
}

export const NAVIGATION_ITEMS = [
  { label: 'Dashboard', path: 'dashboard', icon: 'dashboard' },
  { label: 'Finance', path: 'finance', icon: 'dollar-circle' },
  { label: 'Inventory', path: 'inventory', icon: 'inbox' },
  { label: 'Procurement', path: 'procurement', icon: 'shopping-cart' },
  { label: 'HR', path: 'hr', icon: 'team' },
] as const satisfies readonly NavigationItem[];
