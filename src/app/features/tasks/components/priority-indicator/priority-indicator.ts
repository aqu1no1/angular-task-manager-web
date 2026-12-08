import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { TaskPriority } from '@features/tasks/models/task';

const LEVELS: Record<TaskPriority, number> = { Low: 1, Medium: 2, High: 3 };

/**
 * Prioridade da tarefa em três barras crescentes, seguidas do nome.
 *
 * Baixa acende uma barra, média duas e alta as três, em laranja. As barras são
 * decorativas; o nome da prioridade vem sempre escrito ao lado.
 *
 * @example
 * ```html
 * <app-priority-indicator [priority]="task.priority" />
 * ```
 */
@Component({
  selector: 'app-priority-indicator',
  imports: [TranslocoPipe],
  host: { class: 'inline-flex items-center gap-2 text-support text-ink-2' },
  template: `
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
      @for (bar of bars; track bar.x) {
        <rect
          [attr.x]="bar.x"
          [attr.y]="bar.y"
          width="3"
          [attr.height]="bar.height"
          rx="1"
          [attr.fill]="fill($index)"
          [attr.data-on]="$index < level()"
        />
      }
    </svg>
    {{ 'tasks.priority.' + priority() | transloco }}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PriorityIndicator {
  /** Prioridade vinda da API. */
  readonly priority = input.required<TaskPriority>();

  protected readonly bars = [
    { x: 1, y: 8, height: 5 },
    { x: 5.5, y: 5, height: 8 },
    { x: 10, y: 2, height: 11 },
  ];
  protected readonly level = computed(() => LEVELS[this.priority()]);

  protected fill(index: number): string {
    if (index >= this.level()) return 'var(--color-line-dashed)';
    return this.priority() === 'High' ? 'var(--color-warning)' : 'var(--color-pending)';
  }
}
