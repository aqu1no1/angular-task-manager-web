import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { LocalDatePipe } from '@core/i18n/local-date.pipe';
import { TaskCommand, allowedTransitions } from '@features/tasks/domain/task-rules';
import { Task, TaskStatus } from '@features/tasks/models/task';
import { Icon } from '@shared/ui/icon/icon';
import { IconName } from '@shared/ui/icon/icon-name';

interface Step {
  status: TaskStatus;
  state: 'done' | 'current' | 'next';
  caption: string | null;
  date: string | null;
}

interface Transition {
  to: TaskStatus;
  command: TaskCommand;
  icon: IconName;
}

const TRANSITION_VIEWS: Record<Exclude<TaskStatus, 'Pending'>, Omit<Transition, 'to'>> = {
  InProgress: { command: 'start', icon: 'play' },
  Completed: { command: 'complete', icon: 'check' },
  Cancelled: { command: 'cancel', icon: 'close' },
};

const CURRENT_COLORS: Record<TaskStatus, { bar: string; text: string }> = {
  Pending: { bar: 'bg-pending', text: 'text-pending' },
  InProgress: { bar: 'bg-progress', text: 'text-progress' },
  Completed: { bar: 'bg-done', text: 'text-done' },
  Cancelled: { bar: 'bg-cancelled', text: 'text-cancelled' },
};

export function lifecycleSteps(task: Task): Step[] {
  const { status } = task;
  const finished = status === 'Completed' || status === 'Cancelled';
  return [
    {
      status: 'Pending',
      state: status === 'Pending' ? 'current' : 'done',
      caption:
        status === 'Pending' ? 'tasks.lifecycle.currentCreatedAt' : 'tasks.lifecycle.createdAt',
      date: task.createdAt,
    },
    {
      status: 'InProgress',
      state: status === 'InProgress' ? 'current' : 'next',
      caption: finished
        ? null
        : status === 'InProgress'
          ? 'tasks.lifecycle.currentStep'
          : 'tasks.lifecycle.optional',
      date: null,
    },
    {
      status: status === 'Cancelled' ? 'Cancelled' : 'Completed',
      state: finished ? 'current' : 'next',
      caption:
        status === 'Cancelled'
          ? 'tasks.lifecycle.finalState'
          : status === 'Completed'
            ? 'tasks.lifecycle.completedAt'
            : 'tasks.lifecycle.serverDefined',
      date: task.completedAt,
    },
  ];
}

/**
 * Ciclo de vida da tarefa no detalhe: as três etapas e as próximas transições.
 *
 * A etapa atual leva `aria-current="step"` e a cor do status; em tarefas
 * canceladas, a última etapa vira Cancelada. A API não guarda quando a tarefa
 * foi iniciada, por isso Em andamento fica apagada e sem data nas finalizadas.
 * Cada transição permitida é um botão que emite a ação; concluídas, canceladas
 * e arquivadas não têm nenhuma.
 *
 * @example
 * ```html
 * <app-task-lifecycle [task]="task" [busy]="commands.isBusy(task.id)" (command)="commands.request($event, task)" />
 * ```
 */
@Component({
  selector: 'app-task-lifecycle',
  imports: [Icon, LocalDatePipe, TranslocoPipe],
  host: { class: 'block' },
  template: `
    <section
      aria-labelledby="lifecycle-title"
      class="flex flex-col gap-5 rounded-card border border-line bg-surface p-6"
    >
      <div class="flex flex-col gap-1">
        <h2 id="lifecycle-title" class="text-section">{{ 'tasks.lifecycle.title' | transloco }}</h2>
        @if (transitions().length) {
          <p class="text-support text-ink-muted">{{ 'tasks.lifecycle.current' | transloco }}</p>
        }
      </div>
      <ol class="grid grid-cols-3 gap-2">
        @for (step of steps(); track step.status) {
          <li
            class="flex min-w-0 flex-col gap-2"
            [attr.aria-current]="step.state === 'current' ? 'step' : null"
          >
            <span class="h-1 rounded-full" [class]="barClass(step)" aria-hidden="true"></span>
            <span class="text-support font-medium" [class]="textClass(step)">
              {{ 'tasks.status.' + step.status | transloco }}
            </span>
            @if (step.caption) {
              <span class="text-caption text-ink-3">
                {{ step.caption | transloco: { date: (step.date | localDate: 'dateTime') } }}
              </span>
            }
          </li>
        }
      </ol>
      @if (transitions().length) {
        <div class="grid gap-3 sm:grid-cols-2">
          @for (transition of transitions(); track transition.to) {
            <button
              type="button"
              class="flex cursor-pointer flex-col items-start gap-1.5 rounded-xl border border-line-strong bg-surface p-4 text-left enabled:hover:bg-fill disabled:cursor-wait disabled:opacity-60"
              [disabled]="busy()"
              (click)="command.emit(transition.command)"
            >
              <span
                class="inline-flex items-center gap-2 font-medium"
                [class.text-danger]="transition.command === 'cancel'"
              >
                <app-icon [name]="transition.icon" [strokeWidth]="2" />
                {{ 'tasks.actions.' + transition.command | transloco }}
              </span>
              <span class="text-support text-ink-muted">
                {{ 'tasks.status.' + task().status | transloco }} →
                {{ 'tasks.status.' + transition.to | transloco }}
                @if (transition.command === 'cancel') {
                  · {{ 'tasks.lifecycle.final' | transloco }}
                }
              </span>
            </button>
          }
        </div>
        <p class="flex items-center gap-2 text-support text-ink-muted">
          <app-icon name="info" [size]="14" />{{ 'tasks.lifecycle.archiveLater' | transloco }}
        </p>
      }
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskLifecycle {
  /** Tarefa mostrada no detalhe. */
  readonly task = input.required<Task>();
  /** Se uma ação desta tarefa está esperando a API. @default false */
  readonly busy = input(false);
  /** Transição escolhida, ainda sem confirmação. */
  readonly command = output<TaskCommand>();

  protected readonly steps = computed(() => lifecycleSteps(this.task()));
  protected readonly transitions = computed<Transition[]>(() =>
    allowedTransitions(this.task())
      .filter((to) => to !== 'Pending')
      .map((to) => ({ to, ...TRANSITION_VIEWS[to] })),
  );

  protected barClass(step: Step): string {
    if (step.state === 'next') return 'bg-line';
    return step.state === 'done' ? 'bg-ink' : CURRENT_COLORS[step.status].bar;
  }

  protected textClass(step: Step): string {
    if (step.state === 'next') return 'text-ink-muted';
    return step.state === 'done' ? 'text-ink' : CURRENT_COLORS[step.status].text;
  }
}
