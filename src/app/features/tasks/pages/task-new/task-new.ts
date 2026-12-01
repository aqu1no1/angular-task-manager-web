import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Tela de criação de tarefa.
 *
 * Por enquanto mostra só o título. O formulário, as validações e o aviso de
 * alterações não salvas entram na issue #14.
 *
 * Carregada sob demanda pela rota `/tasks/new` em `app.routes.ts`.
 *
 * @example
 * ```html
 * <a routerLink="/tasks/new">Nova tarefa</a>
 * ```
 */
@Component({
  selector: 'app-task-new',
  template: `
    <main class="mx-auto max-w-6xl px-6 py-10">
      <h1 class="text-display">Nova tarefa</h1>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskNew {}
