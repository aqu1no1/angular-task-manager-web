import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Lista de tarefas arquivadas.
 *
 * Por enquanto mostra só o título. A tabela, a busca e a ação de desarquivar
 * entram na issue #17.
 *
 * Carregada sob demanda pela rota `/tasks/archived` em `app.routes.ts`.
 *
 * @example
 * ```html
 * <a routerLink="/tasks/archived">Arquivadas</a>
 * ```
 */
@Component({
  selector: 'app-task-archived',
  template: `
    <main class="mx-auto max-w-6xl px-6 py-10">
      <h1 class="text-display">Arquivadas</h1>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskArchived {}
