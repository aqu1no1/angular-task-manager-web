import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

/**
 * Lista de tarefas (`/tasks`). Ganha filtros, tabela e paginação na issue #12.
 */
@Component({
  selector: 'app-task-list',
  imports: [TranslocoPipe],
  template: `
    <main class="mx-auto max-w-6xl px-6 py-10">
      <h1 class="text-display">{{ 'tasks.list.title' | transloco }}</h1>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskList {}
