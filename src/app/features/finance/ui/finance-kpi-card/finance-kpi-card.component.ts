import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NzIconModule } from 'ng-zorro-antd/icon';

import { FinanceKpi } from '../../models/finance.models';

@Component({
  selector: 'app-finance-kpi-card',
  imports: [CurrencyPipe, NzIconModule],
  template: `
    <article
      class="finance-kpi"
      [class.finance-kpi--expenses]="kpi().key === 'expenses'"
      [class.finance-kpi--profit]="kpi().key === 'profit'"
      [class.finance-kpi--cash]="kpi().key === 'cash'"
    >
      <div class="finance-kpi__top">
        <span class="finance-kpi__label">{{ kpi().label }}</span>
        <span class="finance-kpi__icon" aria-hidden="true">
          <nz-icon [nzType]="kpi().icon" />
        </span>
      </div>
      <p class="finance-kpi__value">{{ kpi().value | currency: 'USD' : 'symbol' : '1.0-0' }}</p>
      <div class="finance-kpi__comparison">
        <span
          class="finance-kpi__change"
          [class.finance-kpi__change--negative]="kpi().tone === 'negative'"
        >
          <nz-icon [nzType]="kpi().direction === 'up' ? 'rise' : 'fall'" aria-hidden="true" />
          {{ kpi().direction === 'up' ? '+' : '-' }}{{ kpi().changePercent }}%
        </span>
        <span class="finance-kpi__comparison-label">vs previous period</span>
      </div>
    </article>
  `,
  styleUrl: './finance-kpi-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FinanceKpiCardComponent {
  readonly kpi = input.required<FinanceKpi>();
}
