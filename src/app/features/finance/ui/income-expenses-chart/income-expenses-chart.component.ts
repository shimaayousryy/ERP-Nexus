import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ChartComponent } from 'ng-apexcharts';
import { ApexAxisChartSeries, ApexOptions } from 'apexcharts';

import { IncomeExpenseSeries } from '../../models/finance.models';

const CURRENCY_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const CHART_OPTIONS: ApexOptions = {
  chart: {
    type: 'area',
    height: 300,
    toolbar: { show: false },
    fontFamily: '"Segoe UI", "Noto Sans Arabic", system-ui, sans-serif',
    animations: { enabled: true, speed: 350 },
  },
  colors: ['#17365d', '#327d80'],
  dataLabels: { enabled: false },
  fill: { type: 'solid', opacity: [0.12, 0.08] },
  grid: { borderColor: '#e2e7ed', strokeDashArray: 4, padding: { left: 8, right: 12 } },
  legend: { position: 'top', horizontalAlign: 'right', fontSize: '12px' },
  markers: { size: 0, hover: { size: 4 } },
  responsive: [
    { breakpoint: 700, options: { chart: { height: 260 }, legend: { position: 'bottom' } } },
  ],
  stroke: { curve: 'smooth', width: 2.5 },
  tooltip: {
    shared: true,
    intersect: false,
    y: { formatter: (value: number): string => CURRENCY_FORMATTER.format(value) },
  },
  xaxis: {
    axisBorder: { show: false },
    axisTicks: { show: false },
    labels: { style: { colors: '#788596', fontSize: '11px' }, rotate: 0 },
  },
  yaxis: {
    labels: {
      formatter: (value: number): string =>
        new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(
          value,
        ),
      style: { colors: '#788596', fontSize: '11px' },
    },
  },
};

@Component({
  selector: 'app-income-expenses-chart',
  imports: [ChartComponent],
  template: `
    <apx-chart
      [chart]="options.chart"
      [colors]="options.colors"
      [dataLabels]="options.dataLabels"
      [fill]="options.fill"
      [grid]="options.grid"
      [legend]="options.legend"
      [markers]="options.markers"
      [responsive]="options.responsive"
      [series]="series()"
      [stroke]="options.stroke"
      [tooltip]="options.tooltip"
      [xaxis]="xaxis()"
      [yaxis]="options.yaxis"
    />
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IncomeExpensesChartComponent {
  readonly data = input.required<IncomeExpenseSeries>();
  readonly series = computed<ApexAxisChartSeries>(() => [
    { name: 'Income', data: [...this.data().income] },
    { name: 'Expenses', data: [...this.data().expenses] },
  ]);
  readonly xaxis = computed<ApexOptions['xaxis']>(() => ({
    ...CHART_OPTIONS.xaxis,
    categories: [...this.data().labels],
  }));
  readonly options = CHART_OPTIONS;
}
