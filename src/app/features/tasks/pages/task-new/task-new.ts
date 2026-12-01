import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Criação de tarefa (`/tasks/new`). Ganha o formulário na issue #14.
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
