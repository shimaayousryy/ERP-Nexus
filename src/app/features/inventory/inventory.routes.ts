import { Routes } from '@angular/router';

export const INVENTORY_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./pages/inventory-overview/inventory-overview.component').then(
        (page) => page.InventoryOverviewComponent,
      ),
  },
];
