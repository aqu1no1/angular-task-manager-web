import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { Viewport } from '@core/viewport/viewport';
import { TaskCard } from '@features/tasks/components/task-card/task-card';
import { TASK_GRID, TaskRow } from '@features/tasks/components/task-row/task-row';
import { TaskCommands } from '@features/tasks/data-access/task-commands';
import { Task } from '@features/tasks/models/task';

/**
 * Tabela de tarefas com cabeçalho de colunas e uma linha por tarefa.
 *
 * Usa grid com os papéis ARIA de tabela, para que leitores de tela anunciem
 * linhas e colunas. No tablet, a coluna Prioridade sai; abaixo de 640 px, a
 * tabela dá lugar a uma lista de `app-task-card`, com as mesmas ações. As ações
 * vão para o `TaskCommands`; a página precisa ter um `app-task-confirmations`
 * para cancelar e excluir. Os estados de carregando, vazio e erro ficam com a
 * página.
 *
 * @example
 * ```html
 * <app-task-table [tasks]="page.items" />
 * ```
 */
@Component({
  selector: 'app-task-table',
  imports: [TaskCard, TaskRow, TranslocoPipe],
  host: { class: 'block overflow-x-auto' },
  template: `
    @if (viewport.phone()) {
      <ul class="flex flex-col gap-2" [attr.aria-label]="'tasks.list.tableLabel' | transloco">
        @for (task of tasks(); track task.id) {
          <li>
            <app-task-card
              [task]="task"
              [busy]="commands.isBusy(task.id)"
              (command)="commands.request($event, task)"
            />
          </li>
        }
      </ul>
    } @else {
      <div
        role="table"
        class="min-w-140 lg:min-w-215"
        [attr.aria-label]="'tasks.list.tableLabel' | transloco"
      >
        <div role="rowgroup">
          <div role="row" [class]="headerClass">
            <span role="columnheader">{{ 'tasks.list.columns.title' | transloco }}</span>
            <span role="columnheader">{{ 'tasks.list.columns.status' | transloco }}</span>
            <span role="columnheader" class="max-lg:hidden">{{
              'tasks.list.columns.priority' | transloco
            }}</span>
            <span role="columnheader">{{ 'tasks.list.columns.dueDate' | transloco }}</span>
            <span role="columnheader" class="text-right">{{
              'tasks.list.columns.actions' | transloco
            }}</span>
          </div>
        </div>
        <div role="rowgroup">
          @for (task of tasks(); track task.id) {
            <app-task-row
              [task]="task"
              [busy]="commands.isBusy(task.id)"
              (command)="commands.request($event, task)"
            />
          }
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskTable {
  protected readonly commands = inject(TaskCommands);
  protected readonly viewport = inject(Viewport);

  /** Tarefas da página atual. */
  readonly tasks = input.required<readonly Task[]>();

  protected readonly headerClass = `${TASK_GRID} h-11 bg-[#FAFAFB] text-caption font-medium text-ink-3`;
}
