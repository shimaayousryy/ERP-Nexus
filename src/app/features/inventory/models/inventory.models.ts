export const INVENTORY_PERIODS = [
  { label: 'This Week', value: 'week' },
  { label: 'This Month', value: 'month' },
  { label: 'This Year', value: 'year' },
] as const;

export type InventoryPeriod = (typeof INVENTORY_PERIODS)[number]['value'];
export type InventoryKpiKey = 'items' | 'stockValue' | 'lowStock' | 'outOfStock';
export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';
export type StockMovementType = 'Received' | 'Issued' | 'Transferred';
export type StockMovementStatus = 'Completed' | 'Pending' | 'In Transit' | 'Cancelled';

export interface InventoryKpi {
  readonly key: InventoryKpiKey;
  readonly label: string;
  readonly value: number;
  readonly format: 'number' | 'currency';
  readonly icon: string;
  readonly supportingText: string;
}

export interface InventoryItem {
  readonly id: string;
  readonly name: string;
  readonly sku: string;
  readonly category: string;
  readonly quantity: number;
  readonly reorderLevel: number;
  readonly unitCost: number;
  readonly stockValue: number;
  readonly status: StockStatus;
}

export interface InventoryCategoryDistribution {
  readonly category: string;
  readonly itemCount: number;
  readonly stockValue: number;
  readonly percentage: number;
}

export interface StockMovementSeries {
  readonly labels: readonly string[];
  readonly received: readonly number[];
  readonly issued: readonly number[];
  readonly transferred: readonly number[];
}

export interface StockMovement {
  readonly referenceNumber: string;
  readonly itemName: string;
  readonly sku: string;
  readonly movementType: StockMovementType;
  readonly warehouse: string;
  readonly quantity: number;
  readonly date: string;
  readonly status: StockMovementStatus;
}

export interface InventoryOverviewData {
  readonly period: InventoryPeriod;
  readonly kpis: readonly InventoryKpi[];
  readonly stockMovement: StockMovementSeries;
  readonly categoryDistribution: readonly InventoryCategoryDistribution[];
  readonly lowStockItems: readonly InventoryItem[];
  readonly recentMovements: readonly StockMovement[];
}
