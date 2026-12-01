import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ChartComponent } from 'ng-apexcharts';
import { ApexNonAxisChartSeries, ApexOptions } from 'apexcharts';

import { FinanceExpenseCategory } from '../../models/finance.models';

const CURRENCY_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const CHART_OPTIONS: ApexOptions = {
  chart: { type: 'donut', height: 270, fontFamily: '"Segoe UI", system-ui, sans-serif' },
  colors: ['#17365d', '#327d80', '#64849f', '#b08b50', '#a8b2bf'],
  dataLabels: { enabled: false },
  legend: { show: false },
  plotOptions: { pie: { donut: { size: '72%' } } },
  stroke: { width: 2, colors: ['#ffffff'] },
  tooltip: { y: { formatter: (value: number): string => CURRENCY_FORMATTER.format(value) } },
  responsive: [{ breakpoint: 520, options: { chart: { height: 235 } } }],
};

@Component({
  selector: 'app-expense-distribution',
  imports: [ChartComponent, CurrencyPipe, DecimalPipe],
  template: `
    <div class="distribution">
      <apx-chart
        [chart]="options.chart"
        [colors]="options.colors"
        [dataLabels]="options.dataLabels"
        [labels]="labels()"
        [legend]="options.legend"
        [plotOptions]="options.plotOptions"
        [responsive]="options.responsive"
        [series]="series()"
        [stroke]="options.stroke"
        [tooltip]="options.tooltip"
      />
      <ul class="distribution__list">
        @for (category of categories(); track category.name; let index = $index) {
          <li class="distribution__item">
            <span class="distribution__name">
              <span
                class="distribution__marker"
                [style.background-color]="markerColors[index]"
              ></span>
              {{ category.name }}
            </span>
            <span class="distribution__value">
              {{ category.amount | currency: 'USD' : 'symbol' : '1.0-0' }}
              <small>{{ category.percentage | number: '1.0-1' }}%</small>
            </span>
          </li>
        }
      </ul>
    </div>
  `,
  styleUrl: './expense-distribution.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpenseDistributionComponent {
  readonly categories = input.required<readonly FinanceExpenseCategory[]>();
  readonly markerColors = ['#17365d', '#327d80', '#64849f', '#b08b50', '#a8b2bf'];
  readonly labels = computed(() => this.categories().map(({ name }) => name));
  readonly series = computed<ApexNonAxisChartSeries>(() =>
    this.categories().map(({ amount }) => amount),
  );
  readonly options = CHART_OPTIONS;
}
