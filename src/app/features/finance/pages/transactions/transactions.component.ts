import { CurrencyPipe, DatePipe, DOCUMENT, DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzDrawerModule } from 'ng-zorro-antd/drawer';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { finalize } from 'rxjs';

import { TransactionsService } from '../../data-access/transactions.service';
import { calculateTransactionStats, filterTransactions, transactionsToCsv } from '../../data-access/transactions.utils';
import {
  EMPTY_TRANSACTION_FILTERS,
  FinanceTransactionRecord,
  TransactionFilters,
  TransactionStats,
} from '../../models/transactions.models';
import { TransactionFiltersComponent } from '../../ui/transaction-filters/transaction-filters.component';
import { TransactionStatsComponent } from '../../ui/transaction-stats/transaction-stats.component';

type RemovableFilter = 'search' | 'type' | 'status' | 'category' | 'dateFrom' | 'dateTo';

@Component({
  selector: 'app-transactions',
  imports: [
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    FormsModule,
    RouterLink,
    NzButtonModule,
    NzDrawerModule,
    NzInputModule,
    NzModalModule,
    NzTableModule,
    NzTagModule,
    TransactionFiltersComponent,
    TransactionStatsComponent,
  ],
  templateUrl: './transactions.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionsComponent implements OnInit {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly transactionsService = inject(TransactionsService);

  readonly allTransactions = signal<readonly FinanceTransactionRecord[]>([]);
  readonly filters = signal<TransactionFilters>({ ...EMPTY_TRANSACTION_FILTERS });
  readonly filteredTransactions = computed(() =>
    filterTransactions(this.allTransactions(), this.filters()),
  );
  readonly stats = computed<TransactionStats>(() =>
    calculateTransactionStats(this.filteredTransactions()),
  );
  readonly activeFilterCount = computed(() => {
    const filters = this.filters();
    return [
      filters.type !== 'all',
      filters.status !== 'all',
      filters.category !== 'all',
      filters.dateFrom !== '' || filters.dateTo !== '',
    ].filter(Boolean).length;
  });
  readonly hasAppliedFilters = computed(() => {
    const filters = this.filters();
    return (
      filters.search !== '' ||
      filters.type !== 'all' ||
      filters.status !== 'all' ||
      filters.category !== 'all' ||
      filters.dateFrom !== '' ||
      filters.dateTo !== ''
    );
  });
  readonly loading = signal(true);
  readonly deleting = signal(false);
  readonly filtersVisible = signal(false);
  readonly deleteTarget = signal<FinanceTransactionRecord | null>(null);
  readonly pageIndex = signal(1);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly idSort = (left: FinanceTransactionRecord, right: FinanceTransactionRecord): number =>
    left.id.localeCompare(right.id);
  readonly dateSort = (left: FinanceTransactionRecord, right: FinanceTransactionRecord): number =>
    Date.parse(left.date) - Date.parse(right.date);
  readonly amountSort = (left: FinanceTransactionRecord, right: FinanceTransactionRecord): number =>
    left.amount - right.amount;
  readonly descriptionSort = (
    left: FinanceTransactionRecord,
    right: FinanceTransactionRecord,
  ): number => left.description.localeCompare(right.description);
  readonly categorySort = (
    left: FinanceTransactionRecord,
    right: FinanceTransactionRecord,
  ): number => left.category.localeCompare(right.category);
  readonly typeSort = (
    left: FinanceTransactionRecord,
    right: FinanceTransactionRecord,
  ): number => left.type.localeCompare(right.type);
  readonly paymentMethodSort = (
    left: FinanceTransactionRecord,
    right: FinanceTransactionRecord,
  ): number => left.paymentMethod.localeCompare(right.paymentMethod);
  readonly statusSort = (
    left: FinanceTransactionRecord,
    right: FinanceTransactionRecord,
  ): number => left.status.localeCompare(right.status);

  ngOnInit(): void {
    void this.loadStylesheets().then(
      () => this.loadTransactions(),
      (error: unknown) => {
        this.loading.set(false);
        this.setError(error);
      },
    );
  }

  setFilters(filters: TransactionFilters): void {
    this.filters.set(filters);
    this.pageIndex.set(1);
  }

  setSearch(search: string): void {
    this.setFilters({ ...this.filters(), search });
  }

  openFilters(): void {
    this.filtersVisible.set(true);
  }

  applyFilters(filters: TransactionFilters): void {
    this.setFilters(filters);
    this.filtersVisible.set(false);
  }

  cancelFilters(): void {
    this.filtersVisible.set(false);
  }

  clearAllFilters(): void {
    this.setFilters({ ...EMPTY_TRANSACTION_FILTERS });
    this.filtersVisible.set(false);
  }

  removeAppliedFilter(filter: RemovableFilter): void {
    const current = this.filters();
    const next: TransactionFilters = {
      ...current,
      search: filter === 'search' ? '' : current.search,
      type: filter === 'type' ? 'all' : current.type,
      status: filter === 'status' ? 'all' : current.status,
      category: filter === 'category' ? 'all' : current.category,
      dateFrom: filter === 'dateFrom' ? '' : current.dateFrom,
      dateTo: filter === 'dateTo' ? '' : current.dateTo,
    };
    this.setFilters(next);
  }

  requestDelete(transaction: FinanceTransactionRecord): void {
    this.errorMessage.set(null);
    this.deleteTarget.set(transaction);
  }

  cancelDelete(): void {
    if (!this.deleting()) {
      this.deleteTarget.set(null);
    }
  }

  confirmDelete(): void {
    const transaction = this.deleteTarget();
    if (!transaction || this.deleting()) {
      return;
    }

    this.errorMessage.set(null);
    this.successMessage.set(null);
    this.deleting.set(true);
    this.transactionsService
      .deleteTransaction(transaction.id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.deleting.set(false)),
      )
      .subscribe({
        next: () => {
          this.deleteTarget.set(null);
          this.pageIndex.set(1);
          this.successMessage.set(`Transaction ${transaction.id} was deleted.`);
        },
        error: (error: unknown) => this.setError(error),
      });
  }

  exportCsv(): void {
    const records = this.filteredTransactions();
    if (records.length === 0) {
      return;
    }

    const csv = transactionsToCsv(records);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = this.document.createElement('a');
    link.href = url;
    const today = new Date();
    const dateSuffix = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
      2,
      '0',
    )}-${String(today.getDate()).padStart(2, '0')}`;
    link.download = `nexus-finance-transactions-${dateSuffix}.csv`;
    link.style.position = 'fixed';
    link.style.insetInlineStart = '-10000px';
    link.style.opacity = '0';
    this.document.body.append(link);
    link.click();
    setTimeout(() => {
      link.remove();
      URL.revokeObjectURL(url);
    }, 1000);
  }

  transactionTypeColor(transaction: FinanceTransactionRecord): string {
    return transaction.type === 'Income' ? 'success' : 'warning';
  }

  statusColor(transaction: FinanceTransactionRecord): string {
    switch (transaction.status) {
      case 'Completed':
        return 'success';
      case 'Pending':
        return 'processing';
      case 'Overdue':
        return 'error';
      case 'Cancelled':
        return 'default';
    }
  }

  retryLoading(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.loadTransactions();
  }

  private loadTransactions(): void {
    this.transactionsService
      .getTransactions()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (records) => {
          this.allTransactions.set(records);
          this.loading.set(false);
        },
        error: (error: unknown) => {
          this.loading.set(false);
          this.setError(error);
        },
      });
  }

  private async loadStylesheets(): Promise<void> {
    const stylesheets: readonly [string, string][] = [
      ['finance-transactions.css', 'finance-transactions-styles'],
      ['finance-transaction-button.css', 'finance-transaction-button-styles'],
      ['finance-transaction-modal.css', 'finance-transaction-modal-styles'],
      ['finance-transaction-input-number.css', 'finance-transaction-input-number-styles'],
      ['dashboard-table.css', 'dashboard-table-styles'],
      ['dashboard-tag.css', 'dashboard-tag-styles'],
    ];
    await Promise.all(stylesheets.map(([fileName, elementId]) => this.loadStylesheet(fileName, elementId)));
  }

  private loadStylesheet(fileName: string, elementId: string): Promise<void> {
    if (this.document.getElementById(elementId)) {
      return Promise.resolve();
    }

    const stylesheet = this.document.createElement('link');
    stylesheet.id = elementId;
    stylesheet.rel = 'stylesheet';
    stylesheet.href = new URL(fileName, this.document.baseURI).href;

    return new Promise((resolve, reject) => {
      stylesheet.addEventListener('load', () => resolve(), { once: true });
      stylesheet.addEventListener(
        'error',
        () => {
          stylesheet.remove();
          reject(new Error(`Could not load finance stylesheet: ${fileName}`));
        },
        { once: true },
      );
      this.document.head.append(stylesheet);
    });
  }

  private setError(error: unknown): void {
    this.errorMessage.set(
      error instanceof Error ? error.message : 'The transaction request could not be completed.',
    );
  }
}
