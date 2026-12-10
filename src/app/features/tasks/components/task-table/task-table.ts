import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { TASK_GRID, TaskRow } from '@features/tasks/components/task-row/task-row';
import { Task } from '@features/tasks/models/task';

/**
 * Tabela de tarefas com cabeçalho de colunas e uma linha por tarefa.
 *
 * Usa grid com os papéis ARIA de tabela, para que leitores de tela anunciem
 * linhas e colunas. Em telas estreitas a tabela mantém a largura mínima e rola
 * na horizontal. Os estados de carregando, vazio e erro ficam com a página.
 *
 * @example
 * ```html
 * <app-task-table [tasks]="page.items" />
 * ```
 */
@Component({
  selector: 'app-task-table',
  imports: [TaskRow, TranslocoPipe],
  host: { class: 'block overflow-x-auto' },
  template: `
    <div role="table" class="min-w-180" [attr.aria-label]="'tasks.list.tableLabel' | transloco">
      <div role="rowgroup">
        <div role="row" [class]="headerClass">
          <span role="columnheader">{{ 'tasks.list.columns.title' | transloco }}</span>
          <span role="columnheader">{{ 'tasks.list.columns.status' | transloco }}</span>
          <span role="columnheader">{{ 'tasks.list.columns.priority' | transloco }}</span>
          <span role="columnheader">{{ 'tasks.list.columns.dueDate' | transloco }}</span>
        </div>
      </div>
      <div role="rowgroup">
        @for (task of tasks(); track task.id) {
          <app-task-row [task]="task" />
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskTable {
  /** Tarefas da página atual. */
  readonly tasks = input.required<readonly Task[]>();

  protected readonly headerClass = `${TASK_GRID} h-11 bg-[#FAFAFB] text-caption font-medium text-ink-3`;
}
