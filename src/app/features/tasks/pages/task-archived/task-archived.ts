import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Tarefas arquivadas (`/tasks/archived`). Ganha tabela e desarquivar na issue #17.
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
