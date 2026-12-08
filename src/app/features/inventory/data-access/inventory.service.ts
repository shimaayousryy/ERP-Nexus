import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';

import {
  InventoryCategoryDistribution,
  InventoryItem,
  InventoryKpi,
  InventoryOverviewData,
  InventoryPeriod,
  StockMovement,
  StockMovementSeries,
} from '../models/inventory.models';
import { INVENTORY_ITEM_FIXTURES, STOCK_MOVEMENT_FIXTURES } from './inventory.fixtures';

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

const STOCK_MOVEMENT_TYPES = ['Received', 'Issued', 'Transferred'] as const;

@Injectable({ providedIn: 'root' })
export class InventoryService {
  getOverview(period: InventoryPeriod): Observable<InventoryOverviewData> {
    return of(this.createOverview(period)).pipe(delay(120));
  }

  private createOverview(period: InventoryPeriod): InventoryOverviewData {
    const now = new Date();
    const periodDays = this.periodDays(period, now);
    const items = this.createInventoryItems();
    const stockValue = items.reduce((total, item) => total + item.stockValue, 0);
    const lowStockItems = items.filter((item) => item.status !== 'In Stock');
    const filteredMovements = this.createMovements(periodDays, now);

    return {
      period,
      kpis: this.createKpis(items.length, stockValue, lowStockItems),
      stockMovement: this.createMovementSeries(period, periodDays, now),
      categoryDistribution: this.createCategoryDistribution(items, stockValue),
      lowStockItems,
      recentMovements: filteredMovements,
    };
  }

  private createInventoryItems(): InventoryItem[] {
    return INVENTORY_ITEM_FIXTURES.map((item) => ({
      ...item,
      stockValue: item.quantity * item.unitCost,
      status:
        item.quantity === 0
          ? 'Out of Stock'
          : item.quantity <= item.reorderLevel
            ? 'Low Stock'
            : 'In Stock',
    }));
  }

  private createKpis(
    totalItems: number,
    stockValue: number,
    lowStockItems: readonly InventoryItem[],
  ): InventoryKpi[] {
    return [
      {
        key: 'items',
        label: 'Total Items',
        value: totalItems,
        format: 'number',
        icon: 'shopping-cart',
        supportingText: 'Active inventory SKUs',
      },
      {
        key: 'stockValue',
        label: 'Total Stock Value',
        value: stockValue,
        format: 'currency',
        icon: 'dollar-circle',
        supportingText: 'Across all categories',
      },
      {
        key: 'lowStock',
        label: 'Low Stock Items',
        value: lowStockItems.filter((item) => item.status === 'Low Stock').length,
        format: 'number',
        icon: 'fall',
        supportingText: 'At or below reorder level',
      },
      {
        key: 'outOfStock',
        label: 'Out of Stock Items',
        value: lowStockItems.filter((item) => item.status === 'Out of Stock').length,
        format: 'number',
        icon: 'inbox',
        supportingText: 'Require immediate attention',
      },
    ];
  }

  private createCategoryDistribution(
    items: readonly InventoryItem[],
    totalStockValue: number,
  ): InventoryCategoryDistribution[] {
    const categories = new Map<string, { itemCount: number; stockValue: number }>();
    for (const item of items) {
      const current = categories.get(item.category) ?? { itemCount: 0, stockValue: 0 };
      categories.set(item.category, {
        itemCount: current.itemCount + 1,
        stockValue: current.stockValue + item.stockValue,
      });
    }

    return [...categories.entries()].map(([category, totals]) => ({
      category,
      ...totals,
      percentage: totalStockValue === 0 ? 0 : (totals.stockValue / totalStockValue) * 100,
    }));
  }

  private createMovementSeries(
    period: InventoryPeriod,
    periodDays: number,
    now: Date,
  ): StockMovementSeries {
    const labels = this.createMovementLabels(period, now);
    const series: Record<(typeof STOCK_MOVEMENT_TYPES)[number], number[]> = {
      Received: Array<number>(labels.length).fill(0),
      Issued: Array<number>(labels.length).fill(0),
      Transferred: Array<number>(labels.length).fill(0),
    };

    STOCK_MOVEMENT_FIXTURES.forEach((movement) => {
      if (movement.status !== 'Completed' || movement.daysAgo >= periodDays) {
        return;
      }

      const date = new Date(now);
      date.setDate(date.getDate() - movement.daysAgo);
      const bucketIndex = this.movementBucketIndex(period, movement.daysAgo, date, now);
      const typeSeries = series[movement.movementType];
      typeSeries[bucketIndex] = (typeSeries[bucketIndex] ?? 0) + movement.quantity;
    });

    return {
      labels,
      received: series.Received,
      issued: series.Issued,
      transferred: series.Transferred,
    };
  }

  private createMovementLabels(period: InventoryPeriod, now: Date): string[] {
    if (period === 'week') {
      return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(now);
        date.setDate(date.getDate() - (6 - index));
        return new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date);
      });
    }

    if (period === 'month') {
      return ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'];
    }

    return Array.from({ length: 12 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (11 - index), 1);
      return new Intl.DateTimeFormat('en-US', { month: 'short' }).format(date);
    });
  }

  private movementBucketIndex(
    period: InventoryPeriod,
    daysAgo: number,
    date: Date,
    now: Date,
  ): number {
    if (period === 'week') {
      return 6 - daysAgo;
    }
    if (period === 'month') {
      return 4 - Math.floor(daysAgo / 7);
    }

    const monthOffset =
      (date.getFullYear() - now.getFullYear()) * 12 + date.getMonth() - now.getMonth();
    return 11 + monthOffset;
  }

  private createMovements(periodDays: number, now: Date): StockMovement[] {
    return STOCK_MOVEMENT_FIXTURES.map(({ daysAgo, ...movement }) => {
      const date = new Date(now);
      date.setDate(date.getDate() - daysAgo);
      return { movement, daysAgo, date: date.toISOString() };
    })
      .filter(({ daysAgo }) => daysAgo < periodDays)
      .map(({ movement, date }) => ({ ...movement, date }))
      .sort((left, right) => right.date.localeCompare(left.date));
  }

  private periodDays(period: InventoryPeriod, now: Date): number {
    if (period === 'week') {
      return 7;
    }
    if (period === 'month') {
      return 30;
    }

    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.floor((today.getTime() - startOfYear.getTime()) / DAY_IN_MILLISECONDS) + 1;
  }
}
