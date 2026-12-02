import { Routes } from '@angular/router';

const loadTransactionFormPage = () =>
  import('./pages/transaction-form-page/transaction-form-page.component').then(
    (page) => page.TransactionFormPageComponent,
  );

export const FINANCE_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./pages/finance-overview/finance-overview.component').then(
        (page) => page.FinanceOverviewComponent,
      ),
  },
  {
    path: 'transactions',
    pathMatch: 'full',
    loadComponent: () =>
      import('./pages/transactions/transactions.component').then(
        (page) => page.TransactionsComponent,
      ),
  },
  {
    path: 'transactions/add',
    data: { mode: 'add' },
    loadComponent: loadTransactionFormPage,
  },
  {
    path: 'transactions/edit/:id',
    data: { mode: 'edit' },
    loadComponent: loadTransactionFormPage,
  },
  {
    path: 'transactions/view/:id',
    data: { mode: 'view' },
    loadComponent: loadTransactionFormPage,
  },
];
