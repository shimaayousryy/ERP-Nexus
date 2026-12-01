import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';

import {
  CashFlowSeries,
  FinanceExpenseCategory,
  FinanceOverviewData,
  FinancePeriod,
  FinanceTransaction,
  IncomeExpenseSeries,
} from '../models/finance.models';

interface PeriodProfile {
  readonly labels: readonly string[];
  readonly weights: readonly number[];
  readonly dateOffsets: readonly number[];
}

const PERIOD_FACTORS: Record<FinancePeriod, number> = {
  week: 0.25,
  month: 1,
  quarter: 3,
  year: 12,
};

const PERIOD_PROFILES: Record<FinancePeriod, PeriodProfile> = {
  week: {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    weights: [0.12, 0.13, 0.15, 0.15, 0.16, 0.16, 0.13],
    dateOffsets: [0, 1, 2, 3, 4, 5, 6],
  },
  month: {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'],
    weights: [0.18, 0.2, 0.2, 0.21, 0.21],
    dateOffsets: [1, 3, 7, 12, 18, 24, 27, 29],
  },
  quarter: {
    labels: ['Month 1', 'Month 2', 'Month 3'],
    weights: [0.32, 0.33, 0.35],
    dateOffsets: [7, 24, 42, 58, 74, 88, 91, 95],
  },
  year: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    weights: [0.07, 0.07, 0.08, 0.08, 0.08, 0.08, 0.08, 0.08, 0.08, 0.09, 0.1, 0.11],
    dateOffsets: [30, 60, 90, 120, 150, 180, 210, 240],
  },
};

const EXPENSE_FIXTURES = [
  { name: 'Salaries', amount: 84_500 },
  { name: 'Operations', amount: 42_300 },
  { name: 'Marketing', amount: 25_100 },
  { name: 'Technology', amount: 21_800 },
  { name: 'Other', amount: 12_750 },
] as const;

const TRANSACTION_FIXTURES: readonly Omit<FinanceTransaction, 'date' | 'amount'>[] = [
  {
    id: 'FIN-30841',
    description: 'Enterprise annual subscription',
    type: 'Income',
    status: 'Completed',
  },
  { id: 'FIN-30840', description: 'Cloud hosting invoice', type: 'Expense', status: 'Pending' },
  { id: 'FIN-30839', description: 'Consulting milestone payment', type: 'Income', status: 'Completed' },
  { id: 'FIN-30838', description: 'Office lease - November', type: 'Expense', status: 'Overdue' },
  { id: 'FIN-30837', description: 'Marketing campaign', type: 'Expense', status: 'Completed' },
  { id: 'FIN-30836', description: 'Wholesale order settlement', type: 'Income', status: 'Pending' },
  { id: 'FIN-30835', description: 'Duplicate vendor charge', type: 'Expense', status: 'Cancelled' },
  { id: 'FIN-30834', description: 'Professional services retainer', type: 'Income', status: 'Completed' },
];

@Injectable({ providedIn: 'root' })
export class FinanceService {
  getOverview(period: FinancePeriod): Observable<FinanceOverviewData> {
    return of(this.createOverview(period)).pipe(delay(120));
  }

  private createOverview(period: FinancePeriod): FinanceOverviewData {
    const factor = PERIOD_FACTORS[period];
    const profile = PERIOD_PROFILES[period];
    const income = this.scale(425_800, factor);
    const expenses = this.scale(186_450, factor);
    const incomeExpenses = this.createIncomeExpenseSeries(income, expenses, profile);
    const cashFlow = this.createCashFlowSeries(incomeExpenses);
    const expenseCategories = this.createExpenseCategories(expenses);

    return {
      period,
      kpis: [
        {
          key: 'income',
          label: 'Total Income',
          value: income,
          changePercent: 9.6,
          direction: 'up',
          tone: 'positive',
          icon: 'dollar-circle',
        },
        {
          key: 'expenses',
          label: 'Total Expenses',
          value: expenses,
          changePercent: 3.2,
          direction: 'up',
          tone: 'negative',
          icon: 'credit-card',
        },
        {
          key: 'profit',
          label: 'Net Profit',
          value: income - expenses,
          changePercent: 14.8,
          direction: 'up',
          tone: 'positive',
          icon: 'line-chart',
        },
        {
          key: 'cash',
          label: 'Cash Balance',
          value: this.scale(312_680, factor),
          changePercent: 6.4,
          direction: 'up',
          tone: 'positive',
          icon: 'inbox',
        },
      ],
      incomeExpenses,
      cashFlow,
      expenseCategories,
      summary: {
        accountsReceivable: this.scale(128_400, factor),
        accountsPayable: this.scale(76_450, factor),
        outstandingInvoices: this.scaleCount(38, factor),
        overduePayments: this.scaleCount(12, factor),
      },
      transactions: this.createTransactions(period, profile.dateOffsets, factor),
    };
  }

  private createIncomeExpenseSeries(
    income: number,
    expenses: number,
    profile: PeriodProfile,
  ): IncomeExpenseSeries {
    return {
      labels: profile.labels,
      income: this.allocate(income, profile.weights),
      expenses: this.allocate(expenses, profile.weights),
    };
  }

  private createCashFlowSeries(series: IncomeExpenseSeries): CashFlowSeries {
    return {
      labels: series.labels,
      cashIn: series.income,
      cashOut: series.expenses,
      netCashFlow: series.income.map((amount, index) => amount - (series.expenses[index] ?? 0)),
    };
  }

  private createExpenseCategories(targetTotal: number): FinanceExpenseCategory[] {
    const amounts = this.allocate(targetTotal, EXPENSE_FIXTURES.map(({ amount }) => amount));
    return EXPENSE_FIXTURES.map(({ name }, index) => {
      const amount = amounts[index] ?? 0;
      return {
        name,
        amount,
        percentage: (amount / targetTotal) * 100,
      };
    });
  }

  private createTransactions(
    period: FinancePeriod,
    dateOffsets: readonly number[],
    factor: number,
  ): FinanceTransaction[] {
    return TRANSACTION_FIXTURES.map((transaction, index) => {
      const date = new Date();
      const offset = dateOffsets[index] ?? 0;
      if (period === 'year' || period === 'quarter') {
        date.setMonth(date.getMonth() - Math.round(offset / 30));
      } else {
        date.setDate(date.getDate() - offset);
      }

      const fixtureAmount = transaction.type === 'Income' ? 8_500 + index * 1_250 : 2_400 + index * 780;
      return {
        ...transaction,
        date: date.toISOString(),
        amount: this.scale(fixtureAmount, factor) * (transaction.type === 'Expense' ? -1 : 1),
      };
    });
  }

  private allocate(total: number, weights: readonly number[]): number[] {
    const weightTotal = this.sum(weights);
    const values = weights.map((weight) => Math.round((total * weight) / weightTotal));
    const lastIndex = values.length - 1;
    values[lastIndex] = (values[lastIndex] ?? 0) + total - this.sum(values);
    return values;
  }

  private scale(value: number, factor: number): number {
    return Math.max(1, Math.round(value * factor));
  }

  private scaleCount(value: number, factor: number): number {
    return Math.max(1, Math.round(value * factor));
  }

  private sum(values: readonly number[]): number {
    return values.reduce((total, value) => total + value, 0);
  }
}
