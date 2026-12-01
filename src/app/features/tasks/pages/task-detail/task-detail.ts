import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

/**
 * Detalhe de uma tarefa.
 *
 * Por enquanto mostra só o título. Os dados da tarefa e as ações permitidas
 * para cada status entram na issue #15.
 *
 * Carregada sob demanda pela rota `/tasks/:id` em `app.routes.ts`.
 *
 * @example
 * ```html
 * <a [routerLink]="['/tasks', task.id]">{{ task.title }}</a>
 * ```
 */
@Component({
  selector: 'app-task-detail',
  imports: [TranslocoPipe],
  template: `
    <main class="mx-auto max-w-6xl px-6 py-10">
      <h1 class="text-display">{{ 'tasks.detail.title' | transloco }}</h1>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskDetail {}
