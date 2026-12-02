import {
  ChangeDetectionStrategy,
  Component,
  OnChanges,
  input,
  output,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';

import {
  EMPTY_TRANSACTION_FILTERS,
  TRANSACTION_CATEGORIES,
  TransactionFilters,
  TransactionStatusFilter,
  TransactionTypeFilter,
} from '../../models/transactions.models';

@Component({
  selector: 'app-transaction-filters',
  imports: [ReactiveFormsModule, NzButtonModule, NzInputModule, NzSelectModule],
  template: `
    <form
      class="transaction-filters"
      [formGroup]="form"
      aria-label="Transaction filters"
      (ngSubmit)="applyFilters()"
    >
      <div class="transaction-filters__fields">
        <label>
          <span>Transaction Type</span>
          <nz-select formControlName="type" aria-label="Filter by transaction type">
            <nz-option nzValue="all" nzLabel="All types" />
            <nz-option nzValue="Income" nzLabel="Income" />
            <nz-option nzValue="Expense" nzLabel="Expense" />
          </nz-select>
        </label>
        <label>
          <span>Status</span>
          <nz-select formControlName="status" aria-label="Filter by transaction status">
            <nz-option nzValue="all" nzLabel="All statuses" />
            <nz-option nzValue="Completed" nzLabel="Completed" />
            <nz-option nzValue="Pending" nzLabel="Pending" />
            <nz-option nzValue="Overdue" nzLabel="Overdue" />
            <nz-option nzValue="Cancelled" nzLabel="Cancelled" />
          </nz-select>
        </label>
        <label>
          <span>Category</span>
          <nz-select formControlName="category" aria-label="Filter by category">
            <nz-option nzValue="all" nzLabel="All categories" />
            @for (category of categories; track category) {
              <nz-option [nzValue]="category" [nzLabel]="category" />
            }
          </nz-select>
        </label>
        <label>
          <span>From</span>
          <input nz-input formControlName="dateFrom" type="date" aria-label="Start date" />
        </label>
        <label>
          <span>To</span>
          <input nz-input formControlName="dateTo" type="date" aria-label="End date" />
        </label>
      </div>
      <footer class="transaction-filters__actions">
        <button nz-button type="button" (click)="resetDraft()">Reset</button>
        <button nz-button type="button" (click)="cancelled.emit()">Cancel</button>
        <button nz-button nzType="primary" type="submit">Apply</button>
      </footer>
    </form>
  `,
  styleUrl: './transaction-filters.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionFiltersComponent implements OnChanges {
  readonly filters = input.required<TransactionFilters>();
  readonly filtersApplied = output<TransactionFilters>();
  readonly cancelled = output<void>();
  readonly categories = TRANSACTION_CATEGORIES;
  readonly form = new FormGroup({
    type: new FormControl<TransactionTypeFilter>('all', { nonNullable: true }),
    status: new FormControl<TransactionStatusFilter>('all', { nonNullable: true }),
    category: new FormControl<TransactionFilters['category']>('all', { nonNullable: true }),
    dateFrom: new FormControl('', { nonNullable: true }),
    dateTo: new FormControl('', { nonNullable: true }),
  });

  ngOnChanges(): void {
    const filters = this.filters();
    this.form.setValue(
      {
        type: filters.type,
        status: filters.status,
        category: filters.category,
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
      },
      { emitEvent: false },
    );
  }

  applyFilters(): void {
    this.filtersApplied.emit({
      ...EMPTY_TRANSACTION_FILTERS,
      ...this.filters(),
      ...this.form.getRawValue(),
    });
  }

  resetDraft(): void {
    this.form.setValue({
      type: EMPTY_TRANSACTION_FILTERS.type,
      status: EMPTY_TRANSACTION_FILTERS.status,
      category: EMPTY_TRANSACTION_FILTERS.category,
      dateFrom: EMPTY_TRANSACTION_FILTERS.dateFrom,
      dateTo: EMPTY_TRANSACTION_FILTERS.dateTo,
    });
  }
}
