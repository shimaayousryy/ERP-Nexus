import { firstValueFrom } from 'rxjs';

import { FinanceService } from './finance.service';

describe('FinanceService', () => {
  const service = new FinanceService();

  it('reconciles the monthly income, expense, profit, distribution, and cash flow totals', async () => {
    const data = await firstValueFrom(service.getOverview('month'));
    const income = data.kpis.find((kpi) => kpi.key === 'income')?.value;
    const expenses = data.kpis.find((kpi) => kpi.key === 'expenses')?.value;
    const profit = data.kpis.find((kpi) => kpi.key === 'profit')?.value;

    expect(income).toBe(425_800);
    expect(expenses).toBe(186_450);
    expect(profit).toBe(income! - expenses!);
    expect(data.expenseCategories.reduce((total, category) => total + category.amount, 0)).toBe(
      expenses,
    );
    expect(data.expenseCategories.every((category) => category.amount > 0)).toBe(true);
    expect(data.expenseCategories[0]?.amount).toBe(84_500);
    expect(data.cashFlow.cashIn.reduce((total, value) => total + value, 0)).toBe(income);
    expect(data.cashFlow.cashOut.reduce((total, value) => total + value, 0)).toBe(expenses);
    expect(data.cashFlow.netCashFlow.reduce((total, value) => total + value, 0)).toBe(profit);
    expect(data.expenseCategories.reduce((total, category) => total + category.percentage, 0)).toBeCloseTo(
      100,
    );
  });

  it('returns period-appropriate labels and reconciled values for every period', async () => {
    const periods = ['week', 'month', 'quarter', 'year'] as const;
    const reports = await Promise.all(
      periods.map((period) => firstValueFrom(service.getOverview(period))),
    );

    expect(reports.map((report) => report.incomeExpenses.labels.length)).toEqual([7, 5, 3, 12]);
    expect(reports.map((report) => report.cashFlow.labels)).toEqual(
      reports.map((report) => report.incomeExpenses.labels),
    );

    for (const report of reports) {
      const income = report.kpis.find((kpi) => kpi.key === 'income')?.value ?? 0;
      const expenses = report.kpis.find((kpi) => kpi.key === 'expenses')?.value ?? 0;
      const profit = report.kpis.find((kpi) => kpi.key === 'profit')?.value ?? 0;
      expect(profit).toBe(income - expenses);
      expect(report.expenseCategories.reduce((total, category) => total + category.amount, 0)).toBe(
        expenses,
      );
      expect(report.expenseCategories.every((category) => category.amount > 0)).toBe(true);
      expect(report.cashFlow.netCashFlow.reduce((total, value) => total + value, 0)).toBe(profit);
    }

    expect(reports[0]?.kpis[0]?.value).toBeLessThan(reports[1]?.kpis[0]?.value ?? 0);
    expect(reports[1]?.kpis[0]?.value).toBeLessThan(reports[2]?.kpis[0]?.value ?? 0);
    expect(reports[2]?.kpis[0]?.value).toBeLessThan(reports[3]?.kpis[0]?.value ?? 0);
  });
});
