import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NzDrawerModule } from 'ng-zorro-antd/drawer';

import { SidebarComponent } from '../navigation/sidebar/sidebar.component';
import { TopbarComponent } from '../navigation/topbar/topbar.component';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, NzDrawerModule, SidebarComponent, TopbarComponent],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShellComponent {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  readonly sidebarCollapsed = signal(false);
  readonly mobileNavigationOpen = signal(false);
  readonly isMobile = signal(false);
  readonly drawerBodyStyle = { padding: '0' };

  constructor() {
    const mediaQuery = this.document.defaultView?.matchMedia('(max-width: 767.98px)');

    if (!mediaQuery) {
      return;
    }

    this.isMobile.set(mediaQuery.matches);

    const updateViewport = (event: MediaQueryListEvent): void => {
      this.isMobile.set(event.matches);

      if (!event.matches) {
        this.mobileNavigationOpen.set(false);
      }
    };

    mediaQuery.addEventListener('change', updateViewport);
    this.destroyRef.onDestroy(() => mediaQuery.removeEventListener('change', updateViewport));
  }

  toggleNavigation(): void {
    if (this.isMobile()) {
      this.mobileNavigationOpen.update((isOpen) => !isOpen);
      return;
    }

    this.sidebarCollapsed.update((isCollapsed) => !isCollapsed);
  }

  closeMobileNavigation(): void {
    this.mobileNavigationOpen.set(false);
  }
}
