import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

/**
 * Tarefas arquivadas (`/tasks/archived`). Ganha tabela e desarquivar na issue #17.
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
