import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NzIconModule } from 'ng-zorro-antd/icon';

import { NAVIGATION_ITEMS, NavigationItem } from '../navigation-items';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, NzIconModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  readonly collapsed = input(false);
  readonly navigationId = input.required<string>();
  readonly navigationSelected = output<void>();
  readonly navigationItems: readonly NavigationItem[] = NAVIGATION_ITEMS;
  readonly routeMatch = { exact: false };
  readonly exactRouteMatch = { exact: true };
}
