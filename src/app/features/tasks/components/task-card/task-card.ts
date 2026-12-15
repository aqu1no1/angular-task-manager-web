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

/**
 * Cartão de uma tarefa, que substitui a linha da tabela no celular.
 *
 * Tem as mesmas informações e ações do `app-task-row`: título com link para o
 * detalhe, status, prioridade, prazo, a ação rápida do status e o menu "Mais
 * ações". O título quebra em até duas linhas em vez de ser cortado em uma.
 *
 * @example
 * ```html
 * <app-task-card [task]="task" [busy]="commands.isBusy(task.id)" (command)="commands.request($event, task)" />
 * ```
 */
@Component({
  selector: 'app-task-card',
  imports: [
    Button,
    DueDate,
    PriorityIndicator,
    RouterLink,
    TaskRowMenu,
    TaskStatusBadge,
    TranslocoPipe,
  ],
  host: { class: 'flex flex-col gap-2 rounded-card border border-line bg-surface p-3.5' },
  template: `
    <div class="flex items-start gap-2">
      <a
        [routerLink]="['/tasks', task().id]"
        class="line-clamp-2 min-w-0 flex-1 rounded-sm py-2.5 font-medium wrap-anywhere"
        [class]="finished() ? 'text-ink-3' : 'text-ink'"
        [class.line-through]="task().status === 'Cancelled'"
        >{{ task().title }}</a
      >
      <app-task-row-menu [task]="task()" [disabled]="busy()" (command)="command.emit($event)" />
    </div>
    <div class="flex flex-wrap items-center gap-3">
      <app-task-status-badge [status]="task().status" />
      <app-priority-indicator [priority]="task().priority" />
    </div>
    <div class="flex min-h-11 flex-wrap items-center justify-between gap-2">
      <app-due-date [date]="task().dueDate" [overdue]="task().isOverdue" [muted]="finished()" />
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
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskCard {
  /** Tarefa vinda da API. */
  readonly task = input.required<Task>();
  /** Se uma ação desta tarefa está esperando a API. @default false */
  readonly busy = input(false);
  /** Ação escolhida no cartão ou no menu, ainda sem confirmação. */
  readonly command = output<TaskCommand>();

  protected readonly quickAction = computed(() => primaryAction(this.task()));
  protected readonly finished = computed(
    () => this.task().status === 'Completed' || this.task().status === 'Cancelled',
  );
}
