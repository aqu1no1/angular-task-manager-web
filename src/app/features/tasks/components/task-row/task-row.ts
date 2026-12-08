import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { DueDate } from '@features/tasks/components/due-date/due-date';
import { PriorityIndicator } from '@features/tasks/components/priority-indicator/priority-indicator';
import { TaskStatusBadge } from '@features/tasks/components/task-status-badge/task-status-badge';
import { Task } from '@features/tasks/models/task';

export const TASK_GRID = 'grid grid-cols-[minmax(0,1fr)_150px_110px_170px] items-center gap-4 px-5';

/**
 * Linha da tabela de tarefas: título e descrição, status, prioridade e prazo.
 *
 * O título leva ao detalhe da tarefa e, como a descrição, fica em uma linha
 * com reticências. Tarefas canceladas aparecem riscadas e em cinza; concluídas
 * e canceladas mostram o prazo no cinza claro.
 *
 * @example
 * ```html
 * <app-task-row [task]="task" />
 * ```
 */
@Component({
  selector: 'app-task-row',
  imports: [DueDate, PriorityIndicator, RouterLink, TaskStatusBadge],
  host: { role: 'row', class: `${TASK_GRID} border-t border-line-soft py-3.5` },
  template: `
    <div role="cell" class="min-w-0">
      <a
        [routerLink]="['/tasks', task().id]"
        class="flex min-w-0 flex-col gap-0.5 rounded-sm hover:text-accent"
        [class]="finished() ? 'text-ink-3' : 'text-ink'"
      >
        <span class="truncate font-medium" [class.line-through]="task().status === 'Cancelled'">
          {{ task().title }}
        </span>
        @if (task().description) {
          <span class="truncate text-support text-ink-3">{{ task().description }}</span>
        }
      </a>
    </div>
    <div role="cell"><app-task-status-badge [status]="task().status" /></div>
    <div role="cell"><app-priority-indicator [priority]="task().priority" /></div>
    <div role="cell">
      <app-due-date [date]="task().dueDate" [overdue]="task().isOverdue" [muted]="finished()" />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskRow {
  /** Tarefa vinda da API. */
  readonly task = input.required<Task>();

  protected readonly finished = computed(
    () => this.task().status === 'Completed' || this.task().status === 'Cancelled',
  );
}
