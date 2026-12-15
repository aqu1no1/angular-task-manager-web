import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { DueDate } from '@features/tasks/components/due-date/due-date';
import { PriorityIndicator } from '@features/tasks/components/priority-indicator/priority-indicator';
import { TaskRowMenu } from '@features/tasks/components/task-row-menu/task-row-menu';
import { TaskStatusBadge } from '@features/tasks/components/task-status-badge/task-status-badge';
import { TaskCommand, primaryAction } from '@features/tasks/domain/task-rules';
import { Task } from '@features/tasks/models/task';
import { Button } from '@shared/ui/button/button';

export const TASK_GRID =
  'grid grid-cols-[minmax(0,1fr)_140px_150px_120px] lg:grid-cols-[minmax(0,1fr)_150px_110px_170px_140px] items-center gap-4 px-5';

/**
 * Linha da tabela de tarefas: título e descrição, status, prioridade,
 * prazo e ações.
 *
 * O título leva ao detalhe da tarefa e, como a descrição, fica em uma linha
 * com reticências, com o texto inteiro na dica do navegador. Tarefas canceladas aparecem riscadas e em cinza; concluídas
 * e canceladas mostram o prazo no cinza claro. Abaixo de 1024 px, a coluna
 * Prioridade sai e a prioridade aparece embaixo do título, no lugar da
 * descrição.
 *
 * A ação rápida depende do status: Iniciar, Concluir ou Arquivar; canceladas
 * não têm. As demais ficam no menu "Mais ações". A linha só pede a ação em
 * `command`; quem usa confirma e chama a API, e `busy` bloqueia os botões
 * enquanto ela responde.
 *
 * @example
 * ```html
 * <app-task-row [task]="task" [busy]="commands.isBusy(task.id)" (command)="commands.request($event, task)" />
 * ```
 */
@Component({
  selector: 'app-task-row',
  imports: [
    Button,
    DueDate,
    PriorityIndicator,
    RouterLink,
    TaskRowMenu,
    TaskStatusBadge,
    TranslocoPipe,
  ],
  host: { role: 'row', class: `${TASK_GRID} border-t border-line-soft py-3.5` },
  template: `
    <div role="cell" class="min-w-0">
      <a
        [routerLink]="['/tasks', task().id]"
        class="flex min-w-0 flex-col gap-0.5 rounded-sm hover:text-accent"
        [class]="finished() ? 'text-ink-3' : 'text-ink'"
      >
        <span
          class="truncate font-medium"
          [class.line-through]="task().status === 'Cancelled'"
          [title]="task().title"
        >
          {{ task().title }}
        </span>
        @if (task().description) {
          <span class="truncate text-support text-ink-3 max-lg:hidden">{{
            task().description
          }}</span>
        }
        <app-priority-indicator class="lg:hidden" [priority]="task().priority" />
      </a>
    </div>
    <div role="cell"><app-task-status-badge [status]="task().status" /></div>
    <div role="cell" class="max-lg:hidden">
      <app-priority-indicator [priority]="task().priority" />
    </div>
    <div role="cell">
      <app-due-date [date]="task().dueDate" [overdue]="task().isOverdue" [muted]="finished()" />
    </div>
    <div role="cell" class="flex items-center justify-end gap-1">
      @if (quickAction(); as action) {
        <button
          appButton
          type="button"
          variant="secondary"
          size="sm"
          [loading]="busy()"
          (click)="command.emit(action)"
        >
          {{ 'tasks.actions.' + action | transloco }}
        </button>
      }
      <app-task-row-menu [task]="task()" [disabled]="busy()" (command)="command.emit($event)" />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskRow {
  /** Tarefa vinda da API. */
  readonly task = input.required<Task>();

  /** Se uma ação desta tarefa está esperando a API. @default false */
  readonly busy = input(false);
  /** Ação escolhida na linha ou no menu, ainda sem confirmação. */
  readonly command = output<TaskCommand>();

  protected readonly quickAction = computed(() => primaryAction(this.task()));
  protected readonly finished = computed(
    () => this.task().status === 'Completed' || this.task().status === 'Cancelled',
  );
}
