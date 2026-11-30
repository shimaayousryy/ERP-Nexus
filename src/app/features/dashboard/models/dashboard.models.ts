export const DASHBOARD_PERIODS = [
  { label: 'Today', value: 'today' },
  { label: 'This Week', value: 'week' },
  { label: 'This Month', value: 'month' },
  { label: 'This Year', value: 'year' },
] as const;

export type DashboardPeriod = (typeof DASHBOARD_PERIODS)[number]['value'];
export type DashboardKpiKey = 'revenue' | 'expenses' | 'profit' | 'orders';
export type DashboardKpiIcon = 'dollar-circle' | 'credit-card' | 'line-chart' | 'shopping-cart';
export type DashboardTransactionStatus = 'Completed' | 'Pending' | 'Cancelled';

export interface DashboardKpi {
  readonly key: DashboardKpiKey;
  readonly label: string;
  readonly value: number;
  readonly format: 'currency' | 'integer';
  readonly changePercent: number;
  readonly direction: 'up' | 'down';
  readonly tone: 'positive' | 'negative';
  readonly icon: DashboardKpiIcon;
}

export interface RevenueExpenseSeries {
  readonly labels: string[];
  readonly revenue: number[];
  readonly expenses: number[];
}

export interface ExpenseCategory {
  readonly name: string;
  readonly amount: number;
  readonly percentage: number;
}

export interface DashboardTransaction {
  readonly id: string;
  readonly description: string;
  readonly date: string;
  readonly category: string;
  readonly amount: number;
  readonly status: DashboardTransactionStatus;
}

export interface TopProduct {
  readonly name: string;
  readonly category: string;
  readonly unitsSold: number;
  readonly revenue: number;
}

export interface DashboardData {
  readonly period: DashboardPeriod;
  readonly kpis: DashboardKpi[];
  readonly revenueExpenses: RevenueExpenseSeries;
  readonly expenseCategories: ExpenseCategory[];
  readonly transactions: DashboardTransaction[];
  readonly topProducts: TopProduct[];
}
