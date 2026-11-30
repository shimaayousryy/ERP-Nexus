import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  template: `
    <section class="not-found" aria-labelledby="not-found-title">
      <p class="not-found__code">404</p>
      <h2 id="not-found-title">Page not found</h2>
      <p>The page may have moved, or the address may be incorrect.</p>
      <a routerLink="/dashboard">Return to dashboard</a>
    </section>
  `,
  styles: `
    .not-found {
      display: grid;
      min-block-size: 50vh;
      align-content: center;
      justify-items: start;
      gap: var(--space-3);
      color: var(--color-text-secondary);
    }

    .not-found__code {
      color: var(--color-accent);
      font-size: var(--font-size-sm);
      font-weight: 700;
      letter-spacing: 0.12em;
    }

    .not-found h2 {
      font-size: var(--font-size-3xl);
    }

    .not-found a {
      margin-block-start: var(--space-2);
      color: var(--color-primary);
      font-weight: 600;
      text-decoration: underline;
      text-underline-offset: 0.2em;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPageComponent {}
