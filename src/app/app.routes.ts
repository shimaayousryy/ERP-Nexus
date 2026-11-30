import { Routes } from '@angular/router';

import { AppShellComponent } from './layout/shell/app-shell.component';

export const routes: Routes = [
  {
    path: '',
    component: AppShellComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadChildren: () =>
          import('./features/dashboard/dashboard.routes').then(
            (feature) => feature.DASHBOARD_ROUTES,
          ),
      },
      {
        path: 'finance',
        loadChildren: () =>
          import('./features/finance/finance.routes').then(
            (feature) => feature.FINANCE_ROUTES,
          ),
      },
      {
        path: 'inventory',
        loadChildren: () =>
          import('./features/inventory/inventory.routes').then(
            (feature) => feature.INVENTORY_ROUTES,
          ),
      },
      {
        path: 'procurement',
        loadChildren: () =>
          import('./features/procurement/procurement.routes').then(
            (feature) => feature.PROCUREMENT_ROUTES,
          ),
      },
      {
        path: 'hr',
        loadChildren: () =>
          import('./features/hr/hr.routes').then((feature) => feature.HR_ROUTES),
      },
      {
        path: '**',
        loadComponent: () =>
          import('./layout/not-found/not-found-page.component').then(
            (component) => component.NotFoundPageComponent,
          ),
      },
    ],
  },
];
