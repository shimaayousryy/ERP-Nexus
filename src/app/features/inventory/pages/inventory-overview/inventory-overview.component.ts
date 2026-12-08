import { AsyncPipe, DatePipe, DecimalPipe, DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';
import {
  Observable,
  catchError,
  combineLatest,
  defer,
  from,
  map,
  of,
  shareReplay,
  startWith,
  switchMap,
} from 'rxjs';

import { InventoryService } from '../../data-access/inventory.service';
import {
  INVENTORY_PERIODS,
  InventoryOverviewData,
  InventoryPeriod,
  StockMovementStatus,
  StockMovementType,
  StockStatus,
} from '../../models/inventory.models';
import { InventoryKpiCardComponent } from '../../ui/inventory-kpi-card/inventory-kpi-card.component';
import { StockDistributionChartComponent } from '../../ui/stock-distribution-chart/stock-distribution-chart.component';
import { StockMovementChartComponent } from '../../ui/stock-movement-chart/stock-movement-chart.component';

type InventoryOverviewState =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly data: InventoryOverviewData }
  | { readonly status: 'error'; readonly message: string };

@Component({
  selector: 'app-inventory-overview',
  imports: [
    AsyncPipe,
    DatePipe,
    DecimalPipe,
    FormsModule,
    NzSelectModule,
    NzTableModule,
    NzTagModule,
    InventoryKpiCardComponent,
    StockDistributionChartComponent,
    StockMovementChartComponent,
  ],
  templateUrl: './inventory-overview.component.html',
  styleUrl: './inventory-overview.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InventoryOverviewComponent {
  private readonly document = inject(DOCUMENT);
  private readonly inventoryService = inject(InventoryService);
  private readonly refreshRequest = signal(0);
  private readonly inventoryStylesLoaded$ = defer(() =>
    from(
      Promise.all([
        this.loadStylesheet('dashboard-table.css', 'inventory-table-styles'),
        this.loadStylesheet('dashboard-tag.css', 'inventory-tag-styles'),
      ]),
    ),
  ).pipe(
    map(() => undefined),
    shareReplay({ bufferSize: 1, refCount: false }),
  );

  readonly periodOptions = INVENTORY_PERIODS;
  readonly selectedPeriod = signal<InventoryPeriod>('month');
  readonly lowStockPageIndex = signal(1);
  readonly movementPageIndex = signal(1);
  readonly currentDate = new Date();
  readonly overviewState$: Observable<InventoryOverviewState> = combineLatest([
    toObservable(this.selectedPeriod),
    toObservable(this.refreshRequest),
    this.inventoryStylesLoaded$,
  ]).pipe(
    switchMap(([period]) =>
      this.inventoryService.getOverview(period).pipe(
        map((data): InventoryOverviewState => ({ status: 'ready', data })),
        startWith({ status: 'loading' } as const),
        catchError((error: unknown) =>
          of({
            status: 'error',
            message:
              error instanceof Error ? error.message : 'Inventory overview could not be loaded.',
          } as const),
        ),
      ),
    ),
    catchError((error: unknown) =>
      of({
        status: 'error',
        message: error instanceof Error ? error.message : 'Inventory overview could not be loaded.',
      } as const),
    ),
  );

  setPeriod(period: InventoryPeriod): void {
    this.selectedPeriod.set(period);
    this.movementPageIndex.set(1);
  }

  refreshData(): void {
    this.refreshRequest.update((request) => request + 1);
  }

  stockStatusColor(status: StockStatus): string {
    switch (status) {
      case 'In Stock':
        return 'success';
      case 'Low Stock':
        return 'warning';
      case 'Out of Stock':
        return 'error';
    }
  }

  movementTypeColor(type: StockMovementType): string {
    switch (type) {
      case 'Received':
        return 'success';
      case 'Issued':
        return 'processing';
      case 'Transferred':
        return 'default';
    }
  }

  movementStatusColor(status: StockMovementStatus): string {
    switch (status) {
      case 'Completed':
        return 'success';
      case 'Pending':
        return 'warning';
      case 'In Transit':
        return 'processing';
      case 'Cancelled':
        return 'default';
    }
  }

  private loadStylesheet(fileName: string, elementId: string): Promise<void> {
    if (this.document.getElementById(elementId)) {
      return Promise.resolve();
    }

    const stylesheet = this.document.createElement('link');
    stylesheet.id = elementId;
    stylesheet.rel = 'stylesheet';
    stylesheet.href = new URL(fileName, this.document.baseURI).href;

    return new Promise((resolve, reject) => {
      stylesheet.addEventListener('load', () => resolve(), { once: true });
      stylesheet.addEventListener(
        'error',
        () => {
          stylesheet.remove();
          reject(new Error(`Could not load inventory stylesheet: ${fileName}`));
        },
        { once: true },
      );
      this.document.head.append(stylesheet);
    });
  }
}
