import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ChartComponent } from 'ng-apexcharts';
import { ApexAxisChartSeries, ApexOptions } from 'apexcharts';

import { RevenueExpenseSeries } from '../../models/dashboard.models';

const REVENUE_CHART_OPTIONS: ApexOptions = {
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
  grid: {
    borderColor: '#e2e7ed',
    strokeDashArray: 4,
    padding: { left: 8, right: 12 },
  },
  legend: {
    position: 'top',
    horizontalAlign: 'right',
    fontSize: '12px',
    markers: { size: 5, strokeWidth: 0 },
    itemMargin: { horizontal: 8 },
  },
  markers: { size: 0, hover: { size: 4 } },
  responsive: [
    {
      breakpoint: 700,
      options: {
        chart: { height: 260 },
        legend: { position: 'bottom', horizontalAlign: 'left' },
      },
    },
  ],
  stroke: { curve: 'smooth', width: 2.5 },
  tooltip: {
    shared: true,
    intersect: false,
    y: {
      formatter: (value: number): string =>
        new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          maximumFractionDigits: 0,
        }).format(value),
    },
  },
  xaxis: {
    axisBorder: { show: false },
    axisTicks: { show: false },
    labels: { style: { colors: '#788596', fontSize: '11px' }, rotate: 0 },
  },
  yaxis: {
    labels: {
      formatter: (value: number): string =>
        new Intl.NumberFormat('en-US', {
          notation: 'compact',
          maximumFractionDigits: 1,
        }).format(value),
      style: { colors: '#788596', fontSize: '11px' },
    },
  },
};

@Component({
  selector: 'app-revenue-chart',
  imports: [ChartComponent],
  template: `
    <apx-chart
      [chart]="chartOptions.chart"
      [colors]="chartOptions.colors"
      [dataLabels]="chartOptions.dataLabels"
      [fill]="chartOptions.fill"
      [grid]="chartOptions.grid"
      [legend]="chartOptions.legend"
      [markers]="chartOptions.markers"
      [responsive]="chartOptions.responsive"
      [series]="chartSeries()"
      [stroke]="chartOptions.stroke"
      [tooltip]="chartOptions.tooltip"
      [xaxis]="chartXAxis()"
      [yaxis]="chartOptions.yaxis"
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
export class RevenueChartComponent {
  readonly data = input.required<RevenueExpenseSeries>();

  readonly chartSeries = computed<ApexAxisChartSeries>(() => [
    { name: 'Revenue', data: this.data().revenue },
    { name: 'Expenses', data: this.data().expenses },
  ]);
  readonly chartXAxis = computed<ApexOptions['xaxis']>(() => ({
    ...REVENUE_CHART_OPTIONS.xaxis,
    categories: this.data().labels,
  }));
  readonly chartOptions = REVENUE_CHART_OPTIONS;
}
