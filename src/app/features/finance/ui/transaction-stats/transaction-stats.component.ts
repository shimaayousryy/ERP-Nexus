import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { TransactionStats } from '../../models/transactions.models';

@Component({
  selector: 'app-transaction-stats',
  imports: [CurrencyPipe, DecimalPipe],
  template: `
    <div class="row g-3">
      <div class="col-12 col-sm-6 col-xl-3">
        <article class="transaction-stat">
          <span>Total Transactions</span>
          <strong>{{ stats().totalTransactions | number }}</strong>
          <small>Matching current filters</small>
        </article>
      </div>
      <div class="col-12 col-sm-6 col-xl-3">
        <article class="transaction-stat transaction-stat--income">
          <span>Total Income</span>
          <strong>{{ stats().totalIncome | currency: 'USD' : 'symbol' : '1.0-0' }}</strong>
          <small>From matching transactions</small>
        </article>
      </div>
      <div class="col-12 col-sm-6 col-xl-3">
        <article class="transaction-stat transaction-stat--expenses">
          <span>Total Expenses</span>
          <strong>{{ stats().totalExpenses | currency: 'USD' : 'symbol' : '1.0-0' }}</strong>
          <small>From matching transactions</small>
        </article>
      </div>
      <div class="col-12 col-sm-6 col-xl-3">
        <article class="transaction-stat transaction-stat--pending">
          <span>Pending Transactions</span>
          <strong>{{ stats().pendingTransactions | number }}</strong>
          <small>Awaiting completion</small>
        </article>
      </div>
    </div>
  `,
  styleUrl: './transaction-stats.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionStatsComponent {
  readonly stats = input.required<TransactionStats>();
}
