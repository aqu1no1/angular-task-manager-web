import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Página 404 para rotas desconhecidas. Ganha o estado vazio do design na issue #9.
 */
@Component({
  selector: 'app-not-found',
  template: `
    <main class="mx-auto max-w-6xl px-6 py-10">
      <h1 class="text-display">Página não encontrada</h1>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {}
