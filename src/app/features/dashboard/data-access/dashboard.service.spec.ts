import { firstValueFrom } from 'rxjs';

import { DashboardService } from './dashboard.service';

describe('DashboardService', () => {
  const service = new DashboardService();

  it('returns the requested period with internally consistent dashboard metrics', async () => {
    const dashboard = await firstValueFrom(service.getDashboardData('month'));
    expect(dashboard.period).toBe('month');
    expect(dashboard.kpis.find((kpi) => kpi.key === 'revenue')?.value).toBe(284_592);
    expect(dashboard.kpis.find((kpi) => kpi.key === 'expenses')?.value).toBe(96_420);
    expect(dashboard.kpis.find((kpi) => kpi.key === 'profit')?.value).toBe(188_172);
    expect(dashboard.revenueExpenses.labels).toHaveLength(dashboard.revenueExpenses.revenue.length);
    expect(dashboard.revenueExpenses.labels).toHaveLength(
      dashboard.revenueExpenses.expenses.length,
    );
    expect(dashboard.revenueExpenses.revenue.reduce((total, value) => total + value, 0)).toBe(
      284_592,
    );
    expect(dashboard.revenueExpenses.expenses.reduce((total, value) => total + value, 0)).toBe(
      96_420,
    );
    expect(
      dashboard.expenseCategories.reduce((total, category) => total + category.amount, 0),
    ).toBe(96_420);
  });

  it('returns appropriately scaled values and date-series for each selected range', async () => {
    const [today, week, month, year] = await Promise.all([
      firstValueFrom(service.getDashboardData('today')),
      firstValueFrom(service.getDashboardData('week')),
      firstValueFrom(service.getDashboardData('month')),
      firstValueFrom(service.getDashboardData('year')),
    ]);

    expect(today.kpis[0]?.value).toBeLessThan(week.kpis[0]?.value ?? 0);
    expect(week.kpis[0]?.value).toBeLessThan(year.kpis[0]?.value ?? 0);
    expect(today.revenueExpenses.labels).toHaveLength(7);
    expect(week.revenueExpenses.labels).toHaveLength(7);
    expect(month.revenueExpenses.labels).toEqual([
      'Week 1',
      'Week 2',
      'Week 3',
      'Week 4',
      'Week 5',
    ]);
    expect(year.revenueExpenses.labels).toHaveLength(12);
    expect(today.transactions[1]?.date.slice(0, 10)).not.toBe(
      week.transactions[1]?.date.slice(0, 10),
    );

    for (const report of [today, week, month, year]) {
      const expectedRevenue = report.kpis.find((kpi) => kpi.key === 'revenue')?.value ?? -1;
      const expectedExpenses = report.kpis.find((kpi) => kpi.key === 'expenses')?.value ?? -1;

      expect(report.revenueExpenses.revenue.reduce((total, value) => total + value, 0)).toBe(
        expectedRevenue,
      );
      expect(report.revenueExpenses.expenses.reduce((total, value) => total + value, 0)).toBe(
        expectedExpenses,
      );
      expect(report.expenseCategories.reduce((total, category) => total + category.amount, 0)).toBe(
        expectedExpenses,
      );
    }

    for (const series of [month.revenueExpenses.revenue, month.revenueExpenses.expenses]) {
      expect(Math.max(...series) / Math.min(...series)).toBeLessThan(1.3);
    }
  });
});
