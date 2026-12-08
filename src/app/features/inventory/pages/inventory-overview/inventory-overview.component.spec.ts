import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import {
  DollarCircleOutline,
  FallOutline,
  InboxOutline,
  ShoppingCartOutline,
} from '@ant-design/icons-angular/icons';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { NEVER, Observable, firstValueFrom, of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { InventoryOverviewData, InventoryPeriod } from '../../models/inventory.models';
import { InventoryService } from '../../data-access/inventory.service';
import { InventoryOverviewComponent } from './inventory-overview.component';

const INVENTORY_STYLE_IDS = ['inventory-table-styles', 'inventory-tag-styles'] as const;

async function createPage(
  getOverview: (period: InventoryPeriod) => Observable<InventoryOverviewData>,
) {
  await TestBed.configureTestingModule({
    imports: [InventoryOverviewComponent],
    providers: [
      provideNzIcons([DollarCircleOutline, FallOutline, InboxOutline, ShoppingCartOutline]),
      { provide: InventoryService, useValue: { getOverview } },
    ],
  }).compileComponents();

  const document = TestBed.inject(DOCUMENT);
  for (const id of INVENTORY_STYLE_IDS) {
    document.getElementById(id)?.remove();
    const style = document.createElement('style');
    style.id = id;
    document.head.append(style);
  }

  const fixture = TestBed.createComponent(InventoryOverviewComponent);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
}

describe('InventoryOverviewComponent', () => {
  it('shows a loading state while the overview request is pending', async () => {
    const fixture = await createPage(() => NEVER);

    expect(fixture.nativeElement.textContent).toContain('Loading inventory overview...');
  });

  it('shows a recoverable error when the overview request fails', async () => {
    const fixture = await createPage(() =>
      throwError(() => new Error('Inventory API unavailable')),
    );

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Inventory API unavailable',
    );
    expect(fixture.nativeElement.querySelector('.inventory-error__retry')).not.toBeNull();
  });

  it('reloads the overview when the selected period changes', async () => {
    const overview = await firstValueFrom(new InventoryService().getOverview('month'));
    const getOverview = vi.fn((period: InventoryPeriod) => of({ ...overview, period }));
    const fixture = await createPage(getOverview);
    const component = fixture.componentInstance;

    component.setPeriod('week');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.selectedPeriod()).toBe('week');
    expect(getOverview).toHaveBeenCalledWith('week');
  });
});
