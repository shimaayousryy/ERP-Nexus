import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, defer, delay, map, of, tap, throwError } from 'rxjs';

import {
  FinanceTransactionRecord,
  TransactionPayload,
} from '../models/transactions.models';
import { TRANSACTION_FIXTURES } from './transaction-fixtures';

@Injectable({ providedIn: 'root' })
export class TransactionsService {
  private readonly transactions = new BehaviorSubject<readonly FinanceTransactionRecord[]>(
    TRANSACTION_FIXTURES.map((transaction) => ({ ...transaction })),
  );
  private nextId = 30_842;

  getTransactions(): Observable<readonly FinanceTransactionRecord[]> {
    return this.transactions.asObservable().pipe(
      map((transactions) => transactions.map((transaction) => ({ ...transaction }))),
      delay(120),
    );
  }

  getTransactionById(id: string): Observable<FinanceTransactionRecord> {
    return defer(() => {
      const transaction = this.transactions.value.find((item) => item.id === id);
      return transaction
        ? of({ ...transaction })
        : throwError(() => new Error(`Transaction ${id} was not found.`));
    }).pipe(delay(80));
  }

  createTransaction(payload: TransactionPayload): Observable<FinanceTransactionRecord> {
    return of(payload).pipe(
      delay(100),
      map((transaction) => {
        this.validatePayload(transaction);
        const created: FinanceTransactionRecord = {
          ...transaction,
          id: `FIN-${this.nextId++}`,
          date: this.toIsoDate(transaction.date),
        };
        this.transactions.next([created, ...this.transactions.value]);
        return { ...created };
      }),
    );
  }

  updateTransaction(
    id: string,
    payload: TransactionPayload,
  ): Observable<FinanceTransactionRecord> {
    return of(payload).pipe(
      delay(100),
      map((transaction) => {
        this.validatePayload(transaction);
        const index = this.transactions.value.findIndex((item) => item.id === id);
        if (index < 0) {
          throw new Error(`Transaction ${id} was not found.`);
        }

        const updated: FinanceTransactionRecord = {
          ...transaction,
          id,
          date: this.toIsoDate(transaction.date),
        };
        const records = [...this.transactions.value];
        records[index] = updated;
        this.transactions.next(records);
        return { ...updated };
      }),
    );
  }

  deleteTransaction(id: string): Observable<void> {
    return of(id).pipe(
      delay(100),
      tap((transactionId) => {
        const records = this.transactions.value;
        if (!records.some((item) => item.id === transactionId)) {
          throw new Error(`Transaction ${transactionId} was not found.`);
        }
        this.transactions.next(records.filter((item) => item.id !== transactionId));
      }),
      map(() => undefined),
    );
  }

  private validatePayload(payload: TransactionPayload): void {
    if (!payload.description.trim()) {
      throw new Error('A transaction description is required.');
    }
    if (!Number.isFinite(payload.amount) || payload.amount <= 0) {
      throw new Error('Transaction amount must be greater than zero.');
    }
    if (!Number.isFinite(Date.parse(payload.date))) {
      throw new Error('A valid transaction date is required.');
    }
  }

  private toIsoDate(date: string): string {
    return new Date(date).toISOString();
  }
}
