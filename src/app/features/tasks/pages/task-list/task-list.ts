import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Lista de tarefas.
 *
 * Por enquanto mostra só o título. Filtros, ordenação, tabela e paginação
 * entram na issue #12.
 *
 * Carregada sob demanda pela rota `/tasks` em `app.routes.ts`.
 *
 * @example
 * ```html
 * <a routerLink="/tasks">Tarefas</a>
 * ```
 */
@Component({
  selector: 'app-task-list',
  template: `
    <main class="mx-auto max-w-6xl px-6 py-10">
      <h1 class="text-display">Tarefas</h1>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskList {}
