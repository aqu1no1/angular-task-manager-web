import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { TaskSummary } from '@features/tasks/models/task-summary';
import { Icon } from '@shared/ui/icon/icon';

const CARDS = [
  { key: 'pending', label: 'tasks.list.tabs.Pending', params: { status: 'Pending' } },
  { key: 'inProgress', label: 'tasks.list.tabs.InProgress', params: { status: 'InProgress' } },
  { key: 'completed', label: 'tasks.list.tabs.Completed', params: { status: 'Completed' } },
  { key: 'overdue', label: 'tasks.home.overdue', params: { overdue: true } },
] as const;

/**
 * Cards da Início com os totais de pendentes, em andamento, concluídas e
 * atrasadas.
 *
 * Cada card abre a lista com o filtro correspondente. Atrasadas só ganha o
 * destaque laranja quando há alguma.
 *
 * @example
 * ```html
 * <app-summary-cards [summary]="summary" />
 * ```
 */
@Component({
  selector: 'app-summary-cards',
  imports: [Icon, RouterLink, TranslocoPipe],
  host: { class: 'grid grid-cols-2 gap-3 lg:grid-cols-4' },
  template: `
    @for (card of cards; track card.key) {
      <a
        routerLink="/tasks"
        [queryParams]="card.params"
        class="flex min-w-0 flex-col gap-2.5 rounded-card border px-5 py-4.5"
        [class]="
          card.key === 'overdue' && summary().overdue > 0
            ? 'border-[#FBD5B5] bg-[#FFF6EE] text-warning hover:bg-warning-soft'
            : 'border-line bg-surface hover:border-line-dashed'
        "
      >
        <span
          class="inline-flex items-center gap-2 text-support"
          [class.text-ink-muted]="card.key !== 'overdue' || summary().overdue === 0"
        >
          @switch (card.key) {
            @case ('pending') {
              <span class="size-2 rounded-full border-[1.5px] border-pending"></span>
            }
            @case ('inProgress') {
              <span class="size-2 rounded-full bg-progress"></span>
            }
            @case ('completed') {
              <app-icon name="check" class="text-done" [size]="12" [strokeWidth]="2.5" />
            }
            @case ('overdue') {
              <app-icon name="clock" [size]="12" [strokeWidth]="2" />
            }
          }
          {{ card.label | transloco }}
        </span>
        <span class="text-[32px] leading-10 font-semibold tracking-[-0.03em]">
          {{ summary()[card.key] }}
        </span>
      </a>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SummaryCards {
  /** Totais vindos de `/api/tasks/summary`. */
  readonly summary = input.required<TaskSummary>();

  protected readonly cards = CARDS;
}
