import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { NzDropdownModule } from 'ng-zorro-antd/dropdown';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { filter, map, startWith } from 'rxjs';

import { NAVIGATION_ITEMS } from '../navigation-items';

@Component({
  selector: 'app-topbar',
  imports: [
    RouterLink,
    NzAvatarModule,
    NzBadgeModule,
    NzBreadCrumbModule,
    NzDropdownModule,
    NzIconModule,
    NzInputModule,
    NzMenuModule,
  ],
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopbarComponent {
  private readonly router = inject(Router);

  readonly navigationExpanded = input.required<boolean>();
  readonly navigationControls = input.required<string>();
  readonly navigationToggle = output<void>();
  readonly userMenuOpen = signal(false);
  readonly user = {
    name: 'Leila Hassan',
    role: 'Operations Manager',
    initials: 'LH',
  };
  readonly pageTitle = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => this.titleForUrl(event.urlAfterRedirects)),
      startWith(this.titleForUrl(this.router.url)),
    ),
    { initialValue: this.titleForUrl(this.router.url) },
  );

  get navigationLabel(): string {
    if (this.navigationControls() === 'mobile-navigation') {
      return this.navigationExpanded() ? 'Close navigation' : 'Open navigation';
    }

    return this.navigationExpanded() ? 'Collapse navigation' : 'Expand navigation';
  }

  private titleForUrl(url: string): string {
    const path = url.split(/[?#]/, 1)[0]?.split('/').filter(Boolean)[0] ?? '';
    return NAVIGATION_ITEMS.find((item) => item.path === path)?.label ?? 'Nexus ERP';
  }
}
