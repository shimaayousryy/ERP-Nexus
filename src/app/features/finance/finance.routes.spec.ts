import { FINANCE_ROUTES } from './finance.routes';

describe('FINANCE_ROUTES', () => {
  it('keeps the overview and registers list, add, edit, and view transaction routes', () => {
    expect(FINANCE_ROUTES[0]?.path).toBe('');
    expect(
      FINANCE_ROUTES.filter((route) => route.path?.startsWith('transactions')).map(
        (route) => route.path,
      ),
    ).toEqual([
      'transactions',
      'transactions/add',
      'transactions/edit/:id',
      'transactions/view/:id',
    ]);
  });

  it('loads one shared transaction form page for add, edit, and view modes', () => {
    const formRoutes = FINANCE_ROUTES.filter(
      (route) => route.path === 'transactions/add' || route.path?.startsWith('transactions/'),
    );
    const modes = formRoutes.map((route) => route.data?.['mode']);

    expect(modes).toEqual(['add', 'edit', 'view']);
    expect(formRoutes[0]?.loadComponent).toBe(formRoutes[1]?.loadComponent);
    expect(formRoutes[1]?.loadComponent).toBe(formRoutes[2]?.loadComponent);
  });
});
