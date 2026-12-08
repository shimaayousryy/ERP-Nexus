import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ChartComponent } from 'ng-apexcharts';
import type { ApexNonAxisChartSeries, ApexOptions } from 'apexcharts';

import { InventoryCategoryDistribution } from '../../models/inventory.models';

const STOCK_DISTRIBUTION_OPTIONS: ApexOptions = {
  chart: {
    type: 'donut',
    height: 290,
    fontFamily: '"Segoe UI", "Noto Sans Arabic", system-ui, sans-serif',
  },
  colors: ['#17365d', '#327d80', '#64849f', '#b08b50', '#a8b2bf'],
  dataLabels: { enabled: false },
  legend: {
    position: 'bottom',
    fontSize: '12px',
    markers: { size: 5, strokeWidth: 0 },
    itemMargin: { horizontal: 8, vertical: 4 },
  },
  plotOptions: {
    pie: {
      donut: {
        size: '72%',
        labels: {
          show: true,
          name: { show: true, color: '#788596', fontSize: '11px' },
          value: {
            show: true,
            color: '#1d2938',
            fontSize: '17px',
            fontWeight: 700,
            formatter: (value: string): string =>
              new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                maximumFractionDigits: 0,
              }).format(Number(value)),
          },
          total: {
            show: true,
            label: 'Stock value',
            color: '#788596',
            fontSize: '11px',
            formatter: (chart: { globals: { seriesTotals: number[] } }): string => {
              const total = chart.globals.seriesTotals.reduce((sum, amount) => sum + amount, 0);
              return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                maximumFractionDigits: 0,
              }).format(total);
            },
          },
        },
      },
    },
  },
  responsive: [
    {
      breakpoint: 700,
      options: {
        chart: { height: 270 },
        legend: { position: 'bottom', horizontalAlign: 'center' },
      },
    },
  ],
  stroke: { width: 2, colors: ['#ffffff'] },
  tooltip: {
    y: {
      formatter: (value: number): string =>
        new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          maximumFractionDigits: 0,
        }).format(value),
    },
  },
};

@Component({
  selector: 'app-stock-distribution-chart',
  imports: [ChartComponent],
  template: `
    <apx-chart
      [chart]="chartOptions.chart"
      [colors]="chartOptions.colors"
      [dataLabels]="chartOptions.dataLabels"
      [labels]="chartLabels()"
      [legend]="chartOptions.legend"
      [plotOptions]="chartOptions.plotOptions"
      [responsive]="chartOptions.responsive"
      [series]="chartSeries()"
      [stroke]="chartOptions.stroke"
      [tooltip]="chartOptions.tooltip"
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
export class StockDistributionChartComponent {
  readonly categories = input.required<readonly InventoryCategoryDistribution[]>();

  readonly chartLabels = computed(() => this.categories().map(({ category }) => category));
  readonly chartSeries = computed<ApexNonAxisChartSeries>(() =>
    this.categories().map(({ stockValue }) => stockValue),
  );
  readonly chartOptions = STOCK_DISTRIBUTION_OPTIONS;
}
