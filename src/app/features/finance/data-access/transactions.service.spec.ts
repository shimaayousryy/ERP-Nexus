import { firstValueFrom } from 'rxjs';

import {
  EMPTY_TRANSACTION_FILTERS,
  FinanceTransactionRecord,
  TransactionPayload,
} from '../models/transactions.models';
import { TRANSACTION_FIXTURES } from './transaction-fixtures';
import {
  calculateTransactionStats,
  filterTransactions,
  transactionsToCsv,
} from './transactions.utils';
import { TransactionsService } from './transactions.service';

describe('TransactionsService', () => {
  let service: TransactionsService;

  beforeEach(() => {
    service = new TransactionsService();
  });

  it('loads the initial typed transaction fixtures asynchronously', async () => {
    const records = await firstValueFrom(service.getTransactions());
    expect(records).toHaveLength(12);
    expect(records[0]?.id).toBe('FIN-30841');
    expect(records.some((record) => record.status === 'Overdue')).toBe(true);
  });

  it('filters by search, type, status, category, and inclusive date range together', () => {
    const filtered = filterTransactions(TRANSACTION_FIXTURES, {
      ...EMPTY_TRANSACTION_FILTERS,
      search: 'OFFICE LEASE',
      type: 'Expense',
      status: 'Overdue',
      category: 'Operations',
      dateFrom: '2026-11-01',
      dateTo: '2026-11-30',
    });

    expect(filtered.map((record) => record.id)).toEqual(['FIN-30838']);
    expect(
      filterTransactions(TRANSACTION_FIXTURES, {
        ...EMPTY_TRANSACTION_FILTERS,
        dateFrom: '2026-12-02',
      }),
    ).toEqual([]);
  });

  it('creates, reads, updates without changing the ID, and deletes a record', async () => {
    const payload: TransactionPayload = {
      description: 'One-time implementation service',
      category: 'Services',
      type: 'Income',
      date: '2026-12-02T12:00:00.000Z',
      paymentMethod: 'Bank Transfer',
      amount: 2_500,
      status: 'Pending',
      referenceNumber: 'SVC-2201',
      notes: 'Initial entry',
    };

    const created = await firstValueFrom(service.createTransaction(payload));
    expect(created.id).toBe('FIN-30842');
    expect((await firstValueFrom(service.getTransactionById(created.id))).notes).toBe('Initial entry');

    const updated = await firstValueFrom(
      service.updateTransaction(created.id, { ...payload, amount: 3_000, status: 'Completed' }),
    );
    expect(updated.id).toBe(created.id);
    expect(updated.amount).toBe(3_000);
    expect(updated.status).toBe('Completed');

    await firstValueFrom(service.deleteTransaction(created.id));
    const remaining = await firstValueFrom(service.getTransactions());
    expect(remaining.some((record) => record.id === created.id)).toBe(false);
  });

  it('calculates statistics from the supplied filtered records', () => {
    const selected = filterTransactions(TRANSACTION_FIXTURES, {
      ...EMPTY_TRANSACTION_FILTERS,
      type: 'Income',
      status: 'Completed',
    });
    expect(calculateTransactionStats(selected)).toEqual({
      totalTransactions: 4,
      totalIncome: 48_025,
      totalExpenses: 0,
      pendingTransactions: 0,
    });
  });

  it('exports every supplied record and escapes commas, quotes, and line breaks', () => {
    const sample: FinanceTransactionRecord = {
      ...TRANSACTION_FIXTURES[0]!,
      description: 'Service, "premium"\nrenewal',
      notes: 'Line one,\r\nLine two',
    };
    const csv = transactionsToCsv([sample]);
    expect(csv.startsWith('\uFEFFTransaction ID,Description,Category')).toBe(true);
    expect(csv).toContain('"Service, ""premium""\nrenewal"');
    expect(csv).toContain('"Line one,\r\nLine two"');
    expect(csv.split('\r\n')).toHaveLength(3);
  });
});
