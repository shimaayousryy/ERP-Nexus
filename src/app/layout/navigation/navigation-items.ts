export interface NavigationItem {
  readonly label: string;
  readonly path: string;
  readonly icon: string;
  readonly children?: readonly NavigationItem[];
}

export const NAVIGATION_ITEMS = [
  { label: 'Dashboard', path: 'dashboard', icon: 'dashboard' },
  {
    label: 'Finance',
    path: 'finance',
    icon: 'dollar-circle',
    children: [{ label: 'Transactions', path: 'finance/transactions', icon: 'credit-card' }],
  },
  { label: 'Inventory', path: 'inventory', icon: 'inbox' },
  { label: 'Procurement', path: 'procurement', icon: 'shopping-cart' },
  { label: 'HR', path: 'hr', icon: 'team' },
] as const satisfies readonly NavigationItem[];
