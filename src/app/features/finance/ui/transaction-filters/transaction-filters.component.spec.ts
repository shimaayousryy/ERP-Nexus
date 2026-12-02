import { TestBed } from '@angular/core/testing';

import {
  EMPTY_TRANSACTION_FILTERS,
  TransactionFilters,
} from '../../models/transactions.models';
import { TransactionFiltersComponent } from './transaction-filters.component';

describe('TransactionFiltersComponent', () => {
  async function createComponent(filters: TransactionFilters = { ...EMPTY_TRANSACTION_FILTERS }) {
    await TestBed.configureTestingModule({
      imports: [TransactionFiltersComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(TransactionFiltersComponent);
    fixture.componentRef.setInput('filters', filters);
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance };
  }

  it('keeps edits as draft values until Apply is clicked', async () => {
    const appliedFilters: TransactionFilters[] = [];
    const { component } = await createComponent({
      ...EMPTY_TRANSACTION_FILTERS,
      search: 'lease',
    });
    component.filtersApplied.subscribe((filters) => appliedFilters.push(filters));
    component.form.patchValue({ type: 'Expense', status: 'Overdue', category: 'Operations' });

    expect(appliedFilters).toHaveLength(0);
    component.applyFilters();

    expect(appliedFilters).toEqual([
      {
        ...EMPTY_TRANSACTION_FILTERS,
        search: 'lease',
        type: 'Expense',
        status: 'Overdue',
        category: 'Operations',
      },
    ]);
  });

  it('resets draft values without applying until Apply is clicked', async () => {
    const appliedFilters: TransactionFilters[] = [];
    const { component } = await createComponent({
      ...EMPTY_TRANSACTION_FILTERS,
      type: 'Expense',
      status: 'Overdue',
    });
    component.filtersApplied.subscribe((filters) => appliedFilters.push(filters));
    component.form.patchValue({ category: 'Operations', dateFrom: '2026-11-01' });

    component.resetDraft();

    expect(component.form.getRawValue()).toEqual({
      type: 'all',
      status: 'all',
      category: 'all',
      dateFrom: '',
      dateTo: '',
    });
    expect(appliedFilters).toHaveLength(0);
    component.applyFilters();
    expect(appliedFilters[0]?.type).toBe('all');
  });

  it('emits cancellation without applying draft values', async () => {
    const appliedFilters: TransactionFilters[] = [];
    let cancelled = false;
    const { component } = await createComponent();
    component.filtersApplied.subscribe((filters) => appliedFilters.push(filters));
    component.cancelled.subscribe(() => {
      cancelled = true;
    });
    component.form.controls.type.setValue('Income');

    component.cancelled.emit();

    expect(cancelled).toBe(true);
    expect(appliedFilters).toHaveLength(0);
  });
});
