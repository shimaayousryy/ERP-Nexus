import { INVENTORY_ROUTES } from './inventory.routes';

describe('INVENTORY_ROUTES', () => {
  it('lazy-loads the inventory overview at the feature root', () => {
    expect(INVENTORY_ROUTES).toHaveLength(1);
    expect(INVENTORY_ROUTES[0]?.path).toBe('');
    expect(INVENTORY_ROUTES[0]?.pathMatch).toBe('full');
    expect(INVENTORY_ROUTES[0]?.loadComponent).toBeTypeOf('function');
  });
});
