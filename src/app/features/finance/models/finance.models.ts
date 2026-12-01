export const FINANCE_PERIODS = [
  { label: 'This Week', value: 'week' },
  { label: 'This Month', value: 'month' },
  { label: 'This Quarter', value: 'quarter' },
  { label: 'This Year', value: 'year' },
] as const;

export type FinancePeriod = (typeof FINANCE_PERIODS)[number]['value'];
export type FinanceKpiKey = 'income' | 'expenses' | 'profit' | 'cash';
export type FinanceKpiIcon = 'dollar-circle' | 'credit-card' | 'line-chart' | 'inbox';
export type FinanceTransactionType = 'Income' | 'Expense';
export type FinanceTransactionStatus = 'Completed' | 'Pending' | 'Overdue' | 'Cancelled';

export interface FinanceKpi {
  readonly key: FinanceKpiKey;
  readonly label: string;
  readonly value: number;
  readonly changePercent: number;
  readonly direction: 'up' | 'down';
  readonly tone: 'positive' | 'negative';
  readonly icon: FinanceKpiIcon;
}

export interface IncomeExpenseSeries {
  readonly labels: readonly string[];
  readonly income: readonly number[];
  readonly expenses: readonly number[];
}

export interface CashFlowSeries {
  readonly labels: readonly string[];
  readonly cashIn: readonly number[];
  readonly cashOut: readonly number[];
  readonly netCashFlow: readonly number[];
}

export interface FinanceExpenseCategory {
  readonly name: string;
  readonly amount: number;
  readonly percentage: number;
}

export interface FinanceSummary {
  readonly accountsReceivable: number;
  readonly accountsPayable: number;
  readonly outstandingInvoices: number;
  readonly overduePayments: number;
}

export interface FinanceTransaction {
  readonly id: string;
  readonly description: string;
  readonly type: FinanceTransactionType;
  readonly date: string;
  readonly amount: number;
  readonly status: FinanceTransactionStatus;
}

export interface FinanceOverviewData {
  readonly period: FinancePeriod;
  readonly kpis: readonly FinanceKpi[];
  readonly incomeExpenses: IncomeExpenseSeries;
  readonly cashFlow: CashFlowSeries;
  readonly expenseCategories: readonly FinanceExpenseCategory[];
  readonly summary: FinanceSummary;
  readonly transactions: readonly FinanceTransaction[];
}
