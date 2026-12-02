import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { EMPTY, Observable, catchError, combineLatest, finalize, switchMap, tap } from 'rxjs';

import { TransactionsService } from '../../data-access/transactions.service';
import { FinanceTransactionRecord, TransactionPayload } from '../../models/transactions.models';
import {
  TransactionFormComponent,
  TransactionFormMode,
} from '../../ui/transaction-form/transaction-form.component';

const TRANSACTION_ID_PATTERN = /^FIN-\d{5,}$/;

function isTransactionFormMode(value: unknown): value is TransactionFormMode {
  return value === 'add' || value === 'edit' || value === 'view';
}

@Component({
  selector: 'app-transaction-form-page',
  imports: [RouterLink, NzButtonModule, TransactionFormComponent],
  templateUrl: './transaction-form-page.component.html',
  styleUrl: './transaction-form-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionFormPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly transactionsService = inject(TransactionsService);

  readonly mode = signal<TransactionFormMode>('add');
  readonly transaction = signal<FinanceTransactionRecord | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly title = signal('Add Transaction');

  ngOnInit(): void {
    void this.loadStylesheets().catch((error: unknown) => this.setError(error));
    combineLatest([this.route.data, this.route.paramMap])
      .pipe(
        switchMap(([data, params]) => this.loadRoute(data['mode'], params.get('id'))),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        error: (error: unknown) => this.setError(error),
      });
  }

  private loadRoute(mode: unknown, id: string | null): Observable<FinanceTransactionRecord> {
    this.transaction.set(null);
    this.errorMessage.set(null);
    this.loading.set(true);

    if (!isTransactionFormMode(mode)) {
      this.loading.set(false);
      this.errorMessage.set('The transaction page mode is invalid.');
      return EMPTY;
    }

    this.mode.set(mode);
    this.title.set(
      mode === 'add'
        ? 'Add Transaction'
        : mode === 'edit'
          ? 'Edit Transaction'
          : 'Transaction Details',
    );

    if (mode === 'add') {
      this.loading.set(false);
      return EMPTY;
    }

    if (!id || !TRANSACTION_ID_PATTERN.test(id)) {
      this.loading.set(false);
      this.errorMessage.set('The transaction ID is invalid.');
      return EMPTY;
    }

    return this.transactionsService.getTransactionById(id).pipe(
      tap((record) => this.transaction.set(record)),
      catchError((error: unknown) => {
        this.setError(error);
        return EMPTY;
      }),
      finalize(() => this.loading.set(false)),
    );
  }

  saveTransaction(payload: TransactionPayload): void {
    if (this.mode() === 'view' || this.saving()) {
      return;
    }

    this.errorMessage.set(null);
    this.saving.set(true);
    let request: Observable<FinanceTransactionRecord>;
    if (this.mode() === 'add') {
      request = this.transactionsService.createTransaction(payload);
    } else {
      const current = this.transaction();
      if (!current) {
        this.saving.set(false);
        this.errorMessage.set('The transaction could not be loaded for editing.');
        return;
      }
      request = this.transactionsService.updateTransaction(current.id, payload);
    }

    request
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({
        next: () => this.navigateToList(),
        error: (error: unknown) => this.setError(error),
      });
  }

  returnToList(): void {
    this.navigateToList();
  }

  private navigateToList(): void {
    void this.router.navigate(['/finance/transactions']).then(
      (navigated) => {
        if (!navigated) {
          this.errorMessage.set('Could not return to the transactions list.');
        }
      },
      (error: unknown) => this.setError(error),
    );
  }

  private async loadStylesheets(): Promise<void> {
    await Promise.all([
      this.loadStylesheet('finance-transaction-button.css', 'finance-transaction-button-styles'),
      this.loadStylesheet(
        'finance-transaction-input-number.css',
        'finance-transaction-input-number-styles',
      ),
    ]);
  }

  private loadStylesheet(fileName: string, elementId: string): Promise<void> {
    const document = this.document;
    if (document.getElementById(elementId)) {
      return Promise.resolve();
    }

    const stylesheet = document.createElement('link');
    stylesheet.id = elementId;
    stylesheet.rel = 'stylesheet';
    stylesheet.href = new URL(fileName, document.baseURI).href;

    return new Promise((resolve, reject) => {
      stylesheet.addEventListener('load', () => resolve(), { once: true });
      stylesheet.addEventListener(
        'error',
        () => {
          stylesheet.remove();
          reject(new Error(`Could not load transaction stylesheet: ${fileName}`));
        },
        { once: true },
      );
      document.head.append(stylesheet);
    });
  }

  private setError(error: unknown): void {
    this.errorMessage.set(
      error instanceof Error ? error.message : 'The transaction request could not be completed.',
    );
  }
}
