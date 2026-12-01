import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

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
 * <a routerLink="/tasks/archived">{{ 'nav.archived' | transloco }}</a>
 * ```
 */
@Component({
  selector: 'app-task-archived',
  imports: [TranslocoPipe],
  template: `
    <main class="mx-auto max-w-6xl px-6 py-10">
      <h1 class="text-display">{{ 'tasks.archived.title' | transloco }}</h1>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskArchived {}
