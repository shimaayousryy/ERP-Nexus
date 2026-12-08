import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';

import {
  DashboardData,
  DashboardPeriod,
  ExpenseCategory,
  TopProduct,
} from '../models/dashboard.models';

const PERIOD_FACTORS: Record<DashboardPeriod, number> = {
  today: 0.035,
  week: 0.245,
  month: 1,
  year: 12,
};

const PERIOD_PROFILES: Record<
  DashboardPeriod,
  {
    readonly labels: string[];
    readonly dateOffsets: number[];
    readonly revenueWeights: number[];
    readonly expenseWeights: number[];
  }
> = {
  today: {
    labels: ['8 AM', '10 AM', '12 PM', '2 PM', '4 PM', '6 PM', '8 PM'],
    dateOffsets: [0, 0, 0, 0, 0, 0],
    revenueWeights: [0.08, 0.12, 0.17, 0.19, 0.18, 0.15, 0.11],
    expenseWeights: [0.11, 0.15, 0.16, 0.17, 0.16, 0.14, 0.11],
  },
  week: {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    dateOffsets: [0, 1, 2, 3, 4, 5],
    revenueWeights: [0.12, 0.13, 0.15, 0.15, 0.16, 0.16, 0.13],
    expenseWeights: [0.14, 0.14, 0.15, 0.15, 0.15, 0.14, 0.13],
  },
  month: {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'],
    dateOffsets: [1, 3, 7, 12, 18, 24],
    revenueWeights: [0.18, 0.2, 0.2, 0.21, 0.21],
    expenseWeights: [0.2, 0.2, 0.19, 0.2, 0.21],
  },
  year: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    dateOffsets: [0, 1, 2, 3, 4, 5],
    revenueWeights: [0.07, 0.07, 0.08, 0.08, 0.08, 0.08, 0.08, 0.08, 0.08, 0.09, 0.1, 0.11],
    expenseWeights: [0.08, 0.08, 0.08, 0.08, 0.08, 0.08, 0.08, 0.08, 0.08, 0.09, 0.09, 0.1],
  },
};

const EXPENSE_BREAKDOWN = [
  { name: 'Salaries', amount: 42_100 },
  { name: 'Operations', amount: 22_120 },
  { name: 'Marketing', amount: 12_400 },
  { name: 'Technology', amount: 13_100 },
  { name: 'Other', amount: 6_700 },
] as const;
const PRODUCTS = [
  { name: 'Wireless Headset Pro', category: 'Electronics', unitsSold: 328, revenue: 32_800 },
  { name: 'Ergonomic Office Chair', category: 'Furniture', unitsSold: 214, revenue: 27_820 },
  { name: 'Smart Desk Lamp', category: 'Home & Office', unitsSold: 396, revenue: 19_800 },
  { name: 'USB-C Docking Station', category: 'Electronics', unitsSold: 182, revenue: 18_200 },
] as const;
const TRANSACTION_FIXTURES = [
  {
    id: 'TXN-20481',
    description: 'Enterprise annual subscription',
    category: 'Sales',
    amount: 12_450,
    status: 'Completed',
  },
  {
    id: 'TXN-20480',
    description: 'Office supplies - Q4 restock',
    category: 'Procurement',
    amount: -2_180,
    status: 'Pending',
  },
  {
    id: 'TXN-20479',
    description: 'Cloud infrastructure invoice',
    category: 'Technology',
    amount: -4_620,
    status: 'Completed',
  },
  {
    id: 'TXN-20478',
    description: 'Consulting project milestone',
    category: 'Services',
    amount: 8_750,
    status: 'Completed',
  },
  {
    id: 'TXN-20477',
    description: 'Marketing campaign adjustment',
    category: 'Marketing',
    amount: -1_250,
    status: 'Cancelled',
  },
  {
    id: 'TXN-20476',
    description: 'Wholesale order #4821',
    category: 'Sales',
    amount: 6_340,
    status: 'Pending',
  },
] as const;

@Injectable({ providedIn: 'root' })
export class DashboardService {
  getDashboardData(period: DashboardPeriod): Observable<DashboardData> {
    return of(this.createDashboardData(period)).pipe(delay(120));
  }

  private createDashboardData(period: DashboardPeriod): DashboardData {
    const factor = PERIOD_FACTORS[period];
    const profile = PERIOD_PROFILES[period];
    const revenue = this.scale(284_592, factor);
    const expenses = this.scale(96_420, factor);
    const revenueSeries = this.allocateTotal(revenue, profile.revenueWeights);
    const expenseSeries = this.allocateTotal(expenses, profile.expenseWeights);

    return {
      period,
      kpis: [
        {
          key: 'revenue',
          label: 'Total Revenue',
          value: revenue,
          format: 'currency',
          changePercent: 12.8,
          direction: 'up',
          tone: 'positive',
          icon: 'dollar-circle',
        },
        {
          key: 'expenses',
          label: 'Total Expenses',
          value: expenses,
          format: 'currency',
          changePercent: 4.2,
          direction: 'up',
          tone: 'negative',
          icon: 'credit-card',
        },
        {
          key: 'profit',
          label: 'Net Profit',
          value: revenue - expenses,
          format: 'currency',
          changePercent: 17.6,
          direction: 'up',
          tone: 'positive',
          icon: 'line-chart',
        },
        {
          key: 'orders',
          label: 'Total Orders',
          value: this.scale(1_284, factor),
          format: 'integer',
          changePercent: 8.4,
          direction: 'up',
          tone: 'positive',
          icon: 'shopping-cart',
        },
      ],
      revenueExpenses: {
        labels: profile.labels,
        revenue: revenueSeries,
        expenses: expenseSeries,
      },
      expenseCategories: this.scaleExpenseCategories(factor, expenses),
      transactions: this.createTransactions(period, profile.dateOffsets),
      topProducts: this.scaleProducts(factor),
    };
  }

  private allocateTotal(targetTotal: number, weights: readonly number[]): number[] {
    const series = weights.map((weight) => Math.round(targetTotal * weight));
    const finalIndex = series.length - 1;
    series[finalIndex] = (series[finalIndex] ?? 0) + targetTotal - this.sum(series);
    return series;
  }

  private scaleExpenseCategories(factor: number, targetTotal: number): ExpenseCategory[] {
    const categories = EXPENSE_BREAKDOWN.map((category) => {
      const amount = this.scale(category.amount, factor);
      return {
        name: category.name,
        amount,
        percentage: (category.amount / 96_420) * 100,
      };
    });
    const finalIndex = categories.length - 1;
    const lastCategory = categories[finalIndex];
    if (lastCategory) {
      categories[finalIndex] = {
        ...lastCategory,
        amount:
          lastCategory.amount + targetTotal - this.sum(categories.map(({ amount }) => amount)),
      };
    }
    return categories;
  }

  private createTransactions(
    period: DashboardPeriod,
    dateOffsets: readonly number[],
  ): DashboardData['transactions'] {
    return TRANSACTION_FIXTURES.map((transaction, index) => {
      const offset = dateOffsets[index] ?? 0;
      const date = new Date();
      if (period === 'today') {
        date.setHours(Math.max(0, date.getHours() - index * 2));
      } else if (period === 'year') {
        date.setMonth(date.getMonth() - offset);
      } else {
        date.setDate(date.getDate() - offset);
      }

      return {
        ...transaction,
        date: date.toISOString(),
      };
    });
  }

  private scaleProducts(factor: number): TopProduct[] {
    return PRODUCTS.map((product) => ({
      ...product,
      unitsSold: this.scale(product.unitsSold, factor),
      revenue: this.scale(product.revenue, factor),
    }));
  }

  private scale(value: number, factor: number): number {
    return Math.max(1, Math.round(value * factor));
  }

  private sum(values: readonly number[]): number {
    return values.reduce((total, value) => total + value, 0);
  }
}
