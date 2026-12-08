import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ChartComponent } from 'ng-apexcharts';
import type { ApexAxisChartSeries, ApexOptions } from 'apexcharts';

import { StockMovementSeries } from '../../models/inventory.models';

const STOCK_MOVEMENT_OPTIONS: ApexOptions = {
  chart: {
    type: 'bar',
    height: 300,
    toolbar: { show: false },
    fontFamily: '"Segoe UI", "Noto Sans Arabic", system-ui, sans-serif',
  },
  colors: ['#327d80', '#17365d', '#a8b2bf'],
  dataLabels: { enabled: false },
  grid: { borderColor: '#e2e7ed', strokeDashArray: 4 },
  legend: {
    position: 'top',
    horizontalAlign: 'right',
    fontSize: '12px',
    markers: { size: 5, strokeWidth: 0 },
    itemMargin: { horizontal: 8 },
  },
  plotOptions: { bar: { columnWidth: '48%', borderRadius: 3 } },
  responsive: [
    { breakpoint: 700, options: { chart: { height: 260 }, legend: { position: 'bottom' } } },
  ],
  tooltip: {
    y: {
      formatter: (value: number): string => `${new Intl.NumberFormat('en-US').format(value)} units`,
    },
  },
  xaxis: {
    axisBorder: { show: false },
    axisTicks: { show: false },
    labels: { style: { colors: '#788596', fontSize: '11px' } },
  },
  yaxis: {
    min: 0,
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
  selector: 'app-stock-movement-chart',
  imports: [ChartComponent],
  template: `
    <apx-chart
      [chart]="chartOptions.chart"
      [colors]="chartOptions.colors"
      [dataLabels]="chartOptions.dataLabels"
      [grid]="chartOptions.grid"
      [legend]="chartOptions.legend"
      [plotOptions]="chartOptions.plotOptions"
      [responsive]="chartOptions.responsive"
      [series]="chartSeries()"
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
export class StockMovementChartComponent {
  readonly data = input.required<StockMovementSeries>();

  readonly chartSeries = computed<ApexAxisChartSeries>(() => [
    { name: 'Stock Received', data: [...this.data().received] },
    { name: 'Stock Issued', data: [...this.data().issued] },
    { name: 'Stock Transferred', data: [...this.data().transferred] },
  ]);
  readonly chartXAxis = computed<ApexOptions['xaxis']>(() => ({
    ...STOCK_MOVEMENT_OPTIONS.xaxis,
    categories: [...this.data().labels],
  }));
  readonly chartOptions = STOCK_MOVEMENT_OPTIONS;
}
