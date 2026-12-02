import { AsyncPipe, CurrencyPipe, DatePipe, DOCUMENT, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';
import {
  Observable,
  catchError,
  combineLatest,
  defer,
  from,
  map,
  of,
  shareReplay,
  startWith,
  switchMap,
} from 'rxjs';

import { FinanceService } from '../../data-access/finance.service';
import {
  FINANCE_PERIODS,
  FinanceOverviewData,
  FinancePeriod,
  FinanceTransactionStatus,
} from '../../models/finance.models';
import { CashFlowChartComponent } from '../../ui/cash-flow-chart/cash-flow-chart.component';
import { ExpenseDistributionComponent } from '../../ui/expense-distribution/expense-distribution.component';
import { FinanceKpiCardComponent } from '../../ui/finance-kpi-card/finance-kpi-card.component';
import { IncomeExpensesChartComponent } from '../../ui/income-expenses-chart/income-expenses-chart.component';

type FinanceState =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly data: FinanceOverviewData }
  | { readonly status: 'error'; readonly message: string };

type FinanceQuickAction = 'income' | 'expense' | 'invoice' | 'reports';

const QUICK_ACTION_MESSAGES: Record<FinanceQuickAction, string> = {
  income: 'Add Income is a UI placeholder. Transaction entry is not enabled yet.',
  expense: 'Add Expense is a UI placeholder. Transaction entry is not enabled yet.',
  invoice: 'Create Invoice is a UI placeholder. Invoice creation is not enabled yet.',
  reports: 'Financial reports will be available in a future release.',
};

@Component({
  selector: 'app-finance-overview',
  imports: [
    AsyncPipe,
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    FormsModule,
    RouterLink,
    NzButtonModule,
    NzIconModule,
    NzSelectModule,
    NzTableModule,
    NzTagModule,
    CashFlowChartComponent,
    ExpenseDistributionComponent,
    FinanceKpiCardComponent,
    IncomeExpensesChartComponent,
  ],
  templateUrl: './finance-overview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FinanceOverviewComponent {
  private readonly document = inject(DOCUMENT);
  private readonly financeService = inject(FinanceService);
  private readonly refreshRequest = signal(0);
  private readonly financeStylesLoaded$ = defer(() =>
    from(
      Promise.all([
        this.loadStylesheet('finance-overview.css', 'finance-overview-styles'),
        this.loadStylesheet('dashboard-table.css', 'dashboard-table-styles'),
        this.loadStylesheet('dashboard-tag.css', 'dashboard-tag-styles'),
      ]),
    ),
  ).pipe(
    map(() => undefined),
    shareReplay({ bufferSize: 1, refCount: false }),
  );

  readonly periodOptions = FINANCE_PERIODS;
  readonly selectedPeriod = signal<FinancePeriod>('month');
  readonly pageIndex = signal(1);
  readonly currentDate = new Date();
  readonly quickActionMessage = signal<string | null>(null);
  readonly dashboardState$: Observable<FinanceState> = combineLatest([
    toObservable(this.selectedPeriod),
    toObservable(this.refreshRequest),
    this.financeStylesLoaded$,
  ]).pipe(
    switchMap(([period]) =>
      this.financeService.getOverview(period).pipe(
        map((data): FinanceState => ({ status: 'ready', data })),
        startWith({ status: 'loading' } as const),
        catchError((error: unknown) =>
          of({
            status: 'error',
            message:
              error instanceof Error ? error.message : 'Finance overview could not be loaded.',
          } as const),
        ),
      ),
    ),
    catchError((error: unknown) =>
      of({
        status: 'error',
        message: error instanceof Error ? error.message : 'Finance overview could not be loaded.',
      } as const),
    ),
  );

  setPeriod(period: FinancePeriod): void {
    this.selectedPeriod.set(period);
    this.pageIndex.set(1);
  }

  showQuickAction(action: FinanceQuickAction): void {
    this.quickActionMessage.set(QUICK_ACTION_MESSAGES[action]);
  }

  refreshData(): void {
    this.refreshRequest.update((request) => request + 1);
  }

  statusColor(status: FinanceTransactionStatus): string {
    switch (status) {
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
}
