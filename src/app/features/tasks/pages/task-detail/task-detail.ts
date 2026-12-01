import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

/**
 * Detalhe da tarefa (`/tasks/:id`). Ganha ações por status na issue #15.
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
