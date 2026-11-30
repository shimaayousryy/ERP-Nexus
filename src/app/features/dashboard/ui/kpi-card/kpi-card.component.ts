import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NzIconModule } from 'ng-zorro-antd/icon';

import { DashboardKpi } from '../../models/dashboard.models';

@Component({
  selector: 'app-kpi-card',
  imports: [CurrencyPipe, DecimalPipe, NzIconModule],
  templateUrl: './kpi-card.component.html',
  styleUrl: './kpi-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KpiCardComponent {
  readonly kpi = input.required<DashboardKpi>();
}
