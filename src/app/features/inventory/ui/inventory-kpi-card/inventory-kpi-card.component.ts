import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NzIconModule } from 'ng-zorro-antd/icon';

import { InventoryKpi } from '../../models/inventory.models';

@Component({
  selector: 'app-inventory-kpi-card',
  imports: [CurrencyPipe, DecimalPipe, NzIconModule],
  template: `
    <article class="inventory-kpi">
      <div class="inventory-kpi__top">
        <span class="inventory-kpi__label">{{ kpi().label }}</span>
        <span class="inventory-kpi__icon" aria-hidden="true">
          <nz-icon [nzType]="kpi().icon" />
        </span>
      </div>
      <p class="inventory-kpi__value">
        @if (kpi().format === 'currency') {
          {{ kpi().value | currency: 'USD' : 'symbol' : '1.0-0' }}
        } @else {
          {{ kpi().value | number }}
        }
      </p>
      <span class="inventory-kpi__hint">{{ kpi().supportingText }}</span>
    </article>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
      block-size: 100%;
    }

    .inventory-kpi {
      display: flex;
      min-inline-size: 0;
      min-block-size: 8.5rem;
      block-size: 100%;
      flex-direction: column;
      gap: var(--space-3);
      padding: var(--space-5);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      background: var(--color-surface);
      box-shadow: var(--shadow-sm);
    }

    .inventory-kpi__top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
    }

    .inventory-kpi__label {
      color: var(--color-text-secondary);
      font-size: var(--font-size-sm);
      font-weight: 550;
    }

    .inventory-kpi__icon {
      display: grid;
      inline-size: 2.25rem;
      block-size: 2.25rem;
      flex: 0 0 auto;
      place-items: center;
      border-radius: var(--radius-md);
      background: var(--color-primary-subtle);
      color: var(--color-primary);
      font-size: 1.125rem;
    }

    .inventory-kpi__value {
      color: var(--color-text-primary);
      font-size: clamp(1.45rem, 2.5vw, var(--font-size-2xl));
      font-weight: 700;
      line-height: 1.1;
      font-variant-numeric: tabular-nums;
    }

    .inventory-kpi__hint {
      margin-block-start: auto;
      color: var(--color-text-muted);
      font-size: var(--font-size-xs);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InventoryKpiCardComponent {
  readonly kpi = input.required<InventoryKpi>();
}
