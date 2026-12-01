import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Página inicial (`/`). Ganha resumo, criação rápida e prazos na issue #18.
 */
@Component({
  selector: 'app-home',
  template: `
    <main class="mx-auto max-w-6xl px-6 py-10">
      <h1 class="text-display">Início</h1>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {}
