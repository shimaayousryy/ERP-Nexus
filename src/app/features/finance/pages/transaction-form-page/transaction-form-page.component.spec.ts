import { DOCUMENT } from '@angular/common';
import { By } from '@angular/platform-browser';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { TransactionsService } from '../../data-access/transactions.service';
import { TRANSACTION_FIXTURES } from '../../data-access/transaction-fixtures';
import { FinanceTransactionRecord, TransactionPayload } from '../../models/transactions.models';
import { TransactionFormComponent } from '../../ui/transaction-form/transaction-form.component';
import { TransactionFormPageComponent } from './transaction-form-page.component';

const TEST_TRANSACTION = TRANSACTION_FIXTURES[0]!;
const STYLE_IDS = [
  'finance-transaction-button-styles',
  'finance-transaction-input-number-styles',
] as const;

interface TransactionServiceCalls {
  readonly lookups: string[];
  readonly creates: TransactionPayload[];
  readonly updates: { readonly id: string; readonly payload: TransactionPayload }[];
}

describe('TransactionFormPageComponent', () => {
  async function createPage(mode: string, id?: string) {
    const calls: TransactionServiceCalls = {
      lookups: [],
      creates: [],
      updates: [],
    };
    const service: Pick<
      TransactionsService,
      'getTransactionById' | 'createTransaction' | 'updateTransaction'
    > = {
      getTransactionById: (transactionId): Observable<FinanceTransactionRecord> => {
        calls.lookups.push(transactionId);
        return transactionId === TEST_TRANSACTION.id
          ? of(TEST_TRANSACTION)
          : throwError(() => new Error(`Transaction ${transactionId} was not found.`));
      },
      createTransaction: (payload) => {
        calls.creates.push(payload);
        return of({ ...TEST_TRANSACTION, ...payload });
      },
      updateTransaction: (transactionId, payload) => {
        calls.updates.push({ id: transactionId, payload });
        return of({ ...TEST_TRANSACTION, ...payload, id: transactionId });
      },
    };

    await TestBed.configureTestingModule({
      imports: [TransactionFormPageComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({ mode }),
            paramMap: of(convertToParamMap(id ? { id } : {})),
            snapshot: {
              data: { mode },
              paramMap: convertToParamMap(id ? { id } : {}),
            },
          },
        },
        { provide: TransactionsService, useValue: service },
      ],
    }).compileComponents();

    const document = TestBed.inject(DOCUMENT);
    for (const id of STYLE_IDS) {
      document.getElementById(id)?.remove();
      const style = document.createElement('style');
      style.id = id;
      document.head.append(style);
    }

    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(TransactionFormPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    return { fixture, calls, router };
  }

  it('detects add mode and submits a new transaction', async () => {
    const { fixture, calls, router } = await createPage('add');
    const component = fixture.componentInstance;
    const form = fixture.debugElement
      .query(By.directive(TransactionFormComponent))
      .injector.get(TransactionFormComponent);

    expect(component.mode()).toBe('add');
    expect(component.transaction()).toBeNull();
    expect(form.form.controls.description.value).toBe('');
    expect(form.form.controls.type.value).toBe('');
    expect(form.form.controls.date.value).toBe('');
    form.form.patchValue({
      description: 'Monthly service',
      type: 'Income',
      category: 'Services',
      amount: 125,
      date: '2026-12-01',
      paymentMethod: 'Bank Transfer',
      status: 'Pending',
    });
    form.save();

    expect(calls.creates).toHaveLength(1);
    expect(calls.creates[0]?.description).toBe('Monthly service');
    expect(router.navigate).toHaveBeenCalledWith(['/finance/transactions']);
  });

  it('loads and updates the selected transaction in edit mode', async () => {
    const { fixture, calls, router } = await createPage('edit', TEST_TRANSACTION.id);
    const component = fixture.componentInstance;
    const form = fixture.debugElement
      .query(By.directive(TransactionFormComponent))
      .injector.get(TransactionFormComponent);

    expect(component.mode()).toBe('edit');
    expect(component.transaction()?.id).toBe(TEST_TRANSACTION.id);
    expect(form.form.controls.description.value).toBe(TEST_TRANSACTION.description);
    form.form.controls.amount.setValue(20_000);
    form.save();

    expect(calls.lookups).toEqual([TEST_TRANSACTION.id]);
    expect(calls.updates).toHaveLength(1);
    expect(calls.updates[0]?.id).toBe(TEST_TRANSACTION.id);
    expect(calls.updates[0]?.payload.amount).toBe(20_000);
    expect(router.navigate).toHaveBeenCalledWith(['/finance/transactions']);
  });

  it('loads and disables every field in view mode', async () => {
    const { fixture, calls } = await createPage('view', TEST_TRANSACTION.id);
    const component = fixture.componentInstance;
    const form = fixture.debugElement
      .query(By.directive(TransactionFormComponent))
      .injector.get(TransactionFormComponent);

    expect(component.mode()).toBe('view');
    expect(component.transaction()?.id).toBe(TEST_TRANSACTION.id);
    expect(form.form.disabled).toBe(true);
    expect(fixture.debugElement.query(By.css('#transaction-id')).nativeElement.value).toBe(
      TEST_TRANSACTION.id,
    );
    expect(calls.lookups).toEqual([TEST_TRANSACTION.id]);
  });

  it('rejects IDs with an invalid format without calling the service', async () => {
    const invalid = await createPage('edit', 'not-an-id');
    expect(invalid.fixture.componentInstance.errorMessage()).toBe('The transaction ID is invalid.');
    expect(invalid.calls.lookups).toHaveLength(0);
    expect(invalid.fixture.debugElement.query(By.directive(TransactionFormComponent))).toBeNull();
  });

  it('reports a missing transaction without rendering an editable form', async () => {
    const missing = await createPage('view', 'FIN-99999');
    expect(missing.fixture.componentInstance.errorMessage()).toContain('was not found');
    expect(missing.fixture.debugElement.query(By.directive(TransactionFormComponent))).toBeNull();
  });
});
