import { firstValueFrom } from 'rxjs';

import { INVENTORY_ITEM_FIXTURES, STOCK_MOVEMENT_FIXTURES } from './inventory.fixtures';
import { InventoryService } from './inventory.service';

describe('InventoryService', () => {
  const service = new InventoryService();

  it('calculates inventory KPIs from the item dataset', async () => {
    const overview = await firstValueFrom(service.getOverview('month'));
    const kpis = new Map(overview.kpis.map(({ key, value }) => [key, value]));
    const expectedStockValue = INVENTORY_ITEM_FIXTURES.reduce(
      (total, item) => total + item.quantity * item.unitCost,
      0,
    );

    expect(kpis.get('items')).toBe(INVENTORY_ITEM_FIXTURES.length);
    expect(kpis.get('stockValue')).toBe(expectedStockValue);
    expect(kpis.get('lowStock')).toBe(4);
    expect(kpis.get('outOfStock')).toBe(2);
  });

  it('reconciles stock category distribution to the total inventory valuation', async () => {
    const overview = await firstValueFrom(service.getOverview('month'));
    const stockValue = overview.kpis.find(({ key }) => key === 'stockValue')?.value ?? 0;

    expect(
      overview.categoryDistribution.reduce((total, category) => total + category.stockValue, 0),
    ).toBe(stockValue);
    expect(
      overview.categoryDistribution.reduce((total, category) => total + category.itemCount, 0),
    ).toBe(INVENTORY_ITEM_FIXTURES.length);
    expect(
      overview.categoryDistribution.reduce((total, category) => total + category.percentage, 0),
    ).toBeCloseTo(100, 8);
  });

  it('classifies low and out-of-stock items using their reorder levels', async () => {
    const overview = await firstValueFrom(service.getOverview('month'));

    expect(overview.lowStockItems.every((item) => item.quantity <= item.reorderLevel)).toBe(true);
    expect(overview.lowStockItems.some((item) => item.status === 'Out of Stock')).toBe(true);
    expect(overview.lowStockItems.some((item) => item.status === 'Low Stock')).toBe(true);
    expect(overview.lowStockItems.every((item) => item.status !== 'In Stock')).toBe(true);
  });

  it('aggregates completed stock movements by type for each period', async () => {
    const today = new Date();
    const yearDays =
      Math.floor(
        (new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime() -
          new Date(today.getFullYear(), 0, 1).getTime()) /
          (24 * 60 * 60 * 1000),
      ) + 1;
    for (const [period, rangeDays] of [
      ['week', 7],
      ['month', 30],
      ['year', yearDays],
    ] as const) {
      const overview = await firstValueFrom(service.getOverview(period));
      const expected = STOCK_MOVEMENT_FIXTURES.filter(
        ({ daysAgo, status }) => daysAgo < rangeDays && status === 'Completed',
      );

      expect(overview.stockMovement.received.reduce((sum, quantity) => sum + quantity, 0)).toBe(
        expected
          .filter(({ movementType }) => movementType === 'Received')
          .reduce((sum, movement) => sum + movement.quantity, 0),
      );
      expect(overview.stockMovement.issued.reduce((sum, quantity) => sum + quantity, 0)).toBe(
        expected
          .filter(({ movementType }) => movementType === 'Issued')
          .reduce((sum, movement) => sum + movement.quantity, 0),
      );
      expect(overview.stockMovement.transferred.reduce((sum, quantity) => sum + quantity, 0)).toBe(
        expected
          .filter(({ movementType }) => movementType === 'Transferred')
          .reduce((sum, movement) => sum + movement.quantity, 0),
      );
      expect(overview.recentMovements).toHaveLength(
        STOCK_MOVEMENT_FIXTURES.filter(({ daysAgo }) => daysAgo < rangeDays).length,
      );
    }
  });

  it('returns period-appropriate labels and selected period', async () => {
    const [week, month, year] = await Promise.all([
      firstValueFrom(service.getOverview('week')),
      firstValueFrom(service.getOverview('month')),
      firstValueFrom(service.getOverview('year')),
    ]);

    expect(week.period).toBe('week');
    expect(week.stockMovement.labels).toHaveLength(7);
    expect(month.stockMovement.labels).toEqual(['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5']);
    expect(year.stockMovement.labels).toHaveLength(12);
  });
});
