import {
  FinanceTransactionRecord,
  TransactionFilters,
  TransactionStats,
} from '../models/transactions.models';

export function filterTransactions(
  transactions: readonly FinanceTransactionRecord[],
  filters: TransactionFilters,
): FinanceTransactionRecord[] {
  const search = filters.search.trim().toLocaleLowerCase();

  return transactions.filter((transaction) => {
    const matchesSearch =
      !search ||
      transaction.id.toLocaleLowerCase().includes(search) ||
      transaction.description.toLocaleLowerCase().includes(search);
    const transactionDate = transaction.date.slice(0, 10);

    return (
      matchesSearch &&
      (filters.type === 'all' || transaction.type === filters.type) &&
      (filters.status === 'all' || transaction.status === filters.status) &&
      (filters.category === 'all' || transaction.category === filters.category) &&
      (!filters.dateFrom || transactionDate >= filters.dateFrom) &&
      (!filters.dateTo || transactionDate <= filters.dateTo)
    );
  });
}

export function calculateTransactionStats(
  transactions: readonly FinanceTransactionRecord[],
): TransactionStats {
  return transactions.reduce<TransactionStats>(
    (stats, transaction) => ({
      totalTransactions: stats.totalTransactions + 1,
      totalIncome: stats.totalIncome + (transaction.type === 'Income' ? transaction.amount : 0),
      totalExpenses: stats.totalExpenses + (transaction.type === 'Expense' ? transaction.amount : 0),
      pendingTransactions: stats.pendingTransactions + (transaction.status === 'Pending' ? 1 : 0),
    }),
    { totalTransactions: 0, totalIncome: 0, totalExpenses: 0, pendingTransactions: 0 },
  );
}

function escapeCsvValue(value: string | number): string {
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function transactionsToCsv(transactions: readonly FinanceTransactionRecord[]): string {
  const headers = [
    'Transaction ID',
    'Description',
    'Category',
    'Type',
    'Date',
    'Payment Method',
    'Amount (USD)',
    'Status',
    'Reference Number',
    'Notes',
  ];
  const rows = transactions.map((transaction) => [
    transaction.id,
    transaction.description,
    transaction.category,
    transaction.type,
    transaction.date.slice(0, 10),
    transaction.paymentMethod,
    transaction.type === 'Expense' ? -transaction.amount : transaction.amount,
    transaction.status,
    transaction.referenceNumber,
    transaction.notes,
  ]);
  const csvRows = [headers, ...rows].map((row) => row.map(escapeCsvValue).join(','));
  return `\uFEFF${csvRows.join('\r\n')}`;
}
