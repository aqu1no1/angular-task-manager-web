import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Página exibida quando nenhuma rota corresponde ao endereço.
 *
 * Por enquanto mostra só o título. O estado vazio do design, com o link de
 * volta para as tarefas, entra na issue #9.
 *
 * Carregada sob demanda pela rota `**` em `app.routes.ts`.
 *
 * @example
 * ```ts
 * { path: '**', loadComponent: () => import('@features/tasks/pages/not-found/not-found').then((m) => m.NotFound) }
 * ```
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
