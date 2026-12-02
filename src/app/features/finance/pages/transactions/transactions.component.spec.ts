import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { TRANSACTION_FIXTURES } from '../../data-access/transaction-fixtures';
import { EMPTY_TRANSACTION_FILTERS } from '../../models/transactions.models';
import { TransactionsComponent } from './transactions.component';

describe('TransactionsComponent filter state', () => {
  async function createComponent() {
    await TestBed.configureTestingModule({
      imports: [TransactionsComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(TransactionsComponent);
    return { fixture, component: fixture.componentInstance };
  }

  it('combines search with applied filters and resets pagination when filters change', async () => {
    const { fixture, component } = await createComponent();
    component.allTransactions.set(TRANSACTION_FIXTURES);
    component.pageIndex.set(3);

    component.setFilters({
      ...EMPTY_TRANSACTION_FILTERS,
      search: 'office lease',
      type: 'Expense',
      status: 'Overdue',
      category: 'Operations',
    });

    expect(component.pageIndex()).toBe(1);
    expect(component.filteredTransactions().map((transaction) => transaction.id)).toEqual([
      'FIN-30838',
    ]);
    expect(component.activeFilterCount()).toBe(3);
    expect(component.hasAppliedFilters()).toBe(true);

    component.pageIndex.set(2);
    component.setSearch('office');
    expect(component.pageIndex()).toBe(1);
    expect(component.filters().type).toBe('Expense');
    expect(component.filteredTransactions().map((transaction) => transaction.id)).toEqual([
      'FIN-30838',
      'FIN-30830',
    ]);

    fixture.destroy();
  });

  it('removes individual applied filters and clears all filters', async () => {
    const { fixture, component } = await createComponent();
    component.setFilters({
      ...EMPTY_TRANSACTION_FILTERS,
      search: 'office',
      type: 'Expense',
      dateFrom: '2026-11-01',
    });
    component.pageIndex.set(4);

    component.removeAppliedFilter('type');
    expect(component.filters().type).toBe('all');
    expect(component.filters().search).toBe('office');
    expect(component.activeFilterCount()).toBe(1);
    expect(component.pageIndex()).toBe(1);

    component.clearAllFilters();
    expect(component.filters()).toEqual(EMPTY_TRANSACTION_FILTERS);
    expect(component.hasAppliedFilters()).toBe(false);

    fixture.destroy();
  });

  it('opens filters only on request and cancels without changing applied filters', async () => {
    const { fixture, component } = await createComponent();
    expect(component.filtersVisible()).toBe(false);

    component.openFilters();
    expect(component.filtersVisible()).toBe(true);
    component.cancelFilters();

    expect(component.filtersVisible()).toBe(false);
    expect(component.filters()).toEqual(EMPTY_TRANSACTION_FILTERS);

    fixture.destroy();
  });
});
