import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { TopProduct } from '../../models/dashboard.models';

@Component({
  selector: 'app-top-products',
  imports: [CurrencyPipe, DecimalPipe],
  templateUrl: './top-products.component.html',
  styleUrl: './top-products.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopProductsComponent {
  readonly products = input.required<TopProduct[]>();
}
