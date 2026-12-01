import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ChartComponent } from 'ng-apexcharts';
import { ApexAxisChartSeries, ApexOptions } from 'apexcharts';

import { CashFlowSeries } from '../../models/finance.models';

const CURRENCY_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const CHART_OPTIONS: ApexOptions = {
  chart: {
    type: 'bar',
    height: 300,
    toolbar: { show: false },
    fontFamily: '"Segoe UI", "Noto Sans Arabic", system-ui, sans-serif',
  },
  colors: ['#327d80', '#b08b50', '#17365d'],
  dataLabels: { enabled: false },
  grid: { borderColor: '#e2e7ed', strokeDashArray: 4, padding: { left: 8, right: 12 } },
  legend: { position: 'top', horizontalAlign: 'right', fontSize: '11px' },
  plotOptions: { bar: { columnWidth: '48%', borderRadius: 3 } },
  responsive: [
    { breakpoint: 700, options: { chart: { height: 260 }, legend: { position: 'bottom' } } },
  ],
  stroke: { show: true, width: 2, colors: ['transparent'] },
  tooltip: { y: { formatter: (value: number): string => CURRENCY_FORMATTER.format(value) } },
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
  selector: 'app-cash-flow-chart',
  imports: [ChartComponent],
  template: `
    <apx-chart
      [chart]="options.chart"
      [colors]="options.colors"
      [dataLabels]="options.dataLabels"
      [grid]="options.grid"
      [legend]="options.legend"
      [plotOptions]="options.plotOptions"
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
export class CashFlowChartComponent {
  readonly data = input.required<CashFlowSeries>();
  readonly series = computed<ApexAxisChartSeries>(() => [
    { name: 'Cash In', data: [...this.data().cashIn] },
    { name: 'Cash Out', data: [...this.data().cashOut] },
    { name: 'Net Cash Flow', data: [...this.data().netCashFlow] },
  ]);
  readonly xaxis = computed<ApexOptions['xaxis']>(() => ({
    ...CHART_OPTIONS.xaxis,
    categories: [...this.data().labels],
  }));
  readonly options = CHART_OPTIONS;
}
