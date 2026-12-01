import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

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
 * <a routerLink="/tasks/new">{{ 'nav.newTask' | transloco }}</a>
 * ```
 */
@Component({
  selector: 'app-task-new',
  imports: [TranslocoPipe],
  template: `
    <main class="mx-auto max-w-6xl px-6 py-10">
      <h1 class="text-display">{{ 'tasks.new.title' | transloco }}</h1>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskNew {}
