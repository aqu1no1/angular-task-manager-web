import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Página inicial do Task Manager.
 *
 * Por enquanto mostra só o título. O resumo das tarefas, a criação rápida e os
 * próximos prazos entram na issue #18.
 *
 * Carregada sob demanda pela rota `/` em `app.routes.ts`.
 *
 * @example
 * ```html
 * <a routerLink="/">Início</a>
 * ```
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
