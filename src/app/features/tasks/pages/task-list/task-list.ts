import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Lista de tarefas (`/tasks`). Ganha filtros, tabela e paginação na issue #12.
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
