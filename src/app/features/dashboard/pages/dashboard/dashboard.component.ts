import { AsyncPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { Observable, catchError, combineLatest, map, of, startWith, switchMap } from 'rxjs';

import { DashboardService } from '../../data-access/dashboard.service';
import { DASHBOARD_PERIODS, DashboardData, DashboardPeriod } from '../../models/dashboard.models';
import { ExpenseBreakdownComponent } from '../../ui/expense-breakdown/expense-breakdown.component';
import { KpiCardComponent } from '../../ui/kpi-card/kpi-card.component';
import { RecentTransactionsComponent } from '../../ui/recent-transactions/recent-transactions.component';
import { RevenueChartComponent } from '../../ui/revenue-chart/revenue-chart.component';
import { TopProductsComponent } from '../../ui/top-products/top-products.component';

type DashboardState =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly data: DashboardData }
  | { readonly status: 'error'; readonly message: string };

@Component({
  selector: 'app-dashboard',
  imports: [
    AsyncPipe,
    DatePipe,
    FormsModule,
    NzSelectModule,
    ExpenseBreakdownComponent,
    KpiCardComponent,
    RecentTransactionsComponent,
    RevenueChartComponent,
    TopProductsComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  private readonly dashboardService = inject(DashboardService);
  private readonly refreshRequest = signal(0);

  readonly periodOptions = DASHBOARD_PERIODS;
  readonly selectedPeriod = signal<DashboardPeriod>('month');
  readonly showAllTransactions = signal(false);
  readonly currentDate = new Date();
  readonly dashboardState$: Observable<DashboardState> = combineLatest([
    toObservable(this.selectedPeriod),
    toObservable(this.refreshRequest),
  ]).pipe(
    switchMap(([period]) =>
      this.dashboardService.getDashboardData(period).pipe(
        map((data): DashboardState => ({ status: 'ready', data })),
        startWith({ status: 'loading' } as const),
        catchError((error: unknown) =>
          of({
            status: 'error',
            message: error instanceof Error ? error.message : 'Dashboard data could not be loaded.',
          } as const),
        ),
      ),
    ),
  );

  setPeriod(period: DashboardPeriod): void {
    this.selectedPeriod.set(period);
    this.showAllTransactions.set(false);
  }

  toggleTransactions(): void {
    this.showAllTransactions.update((showAll) => !showAll);
  }

  refreshData(): void {
    this.refreshRequest.update((request) => request + 1);
  }
}
