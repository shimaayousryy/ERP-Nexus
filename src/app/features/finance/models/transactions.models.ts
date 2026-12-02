import { FinanceTransactionStatus, FinanceTransactionType } from './finance.models';

export type { FinanceTransactionStatus, FinanceTransactionType } from './finance.models';

export const INCOME_CATEGORIES = ['Sales', 'Services', 'Interest', 'Other Income'] as const;
export const EXPENSE_CATEGORIES = [
  'Salaries',
  'Operations',
  'Marketing',
  'Technology',
  'Other',
] as const;
export const TRANSACTION_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES] as const;
export const PAYMENT_METHODS = ['Bank Transfer', 'Cash', 'Credit Card', 'Cheque'] as const;

export type FinanceTransactionCategory = (typeof TRANSACTION_CATEGORIES)[number];
export type FinancePaymentMethod = (typeof PAYMENT_METHODS)[number];
export type TransactionTypeFilter = FinanceTransactionType | 'all';
export type TransactionStatusFilter = FinanceTransactionStatus | 'all';

export interface FinanceTransactionRecord {
  readonly id: string;
  readonly description: string;
  readonly category: FinanceTransactionCategory;
  readonly type: FinanceTransactionType;
  readonly date: string;
  readonly paymentMethod: FinancePaymentMethod;
  readonly amount: number;
  readonly status: FinanceTransactionStatus;
  readonly referenceNumber: string;
  readonly notes: string;
}

export type TransactionPayload = Omit<FinanceTransactionRecord, 'id'>;

export interface TransactionFilters {
  readonly search: string;
  readonly type: TransactionTypeFilter;
  readonly status: TransactionStatusFilter;
  readonly category: FinanceTransactionCategory | 'all';
  readonly dateFrom: string;
  readonly dateTo: string;
}

export interface TransactionStats {
  readonly totalTransactions: number;
  readonly totalIncome: number;
  readonly totalExpenses: number;
  readonly pendingTransactions: number;
}

export const EMPTY_TRANSACTION_FILTERS: TransactionFilters = {
  search: '',
  type: 'all',
  status: 'all',
  category: 'all',
  dateFrom: '',
  dateTo: '',
};
