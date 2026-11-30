import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnChanges, input, signal } from '@angular/core';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';

import { DashboardTransaction, DashboardTransactionStatus } from '../../models/dashboard.models';

@Component({
  selector: 'app-recent-transactions',
  imports: [CurrencyPipe, DatePipe, NzTableModule, NzTagModule],
  templateUrl: './recent-transactions.component.html',
  styleUrl: './recent-transactions.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecentTransactionsComponent implements OnChanges {
  readonly transactions = input.required<DashboardTransaction[]>();
  readonly pageSize = input(5);
  readonly pageIndex = signal(1);

  ngOnChanges(): void {
    this.pageIndex.set(1);
  }

  statusColor(status: DashboardTransactionStatus): string {
    switch (status) {
      case 'Completed':
        return 'success';
      case 'Pending':
        return 'warning';
      case 'Cancelled':
        return 'error';
    }
  }
}
