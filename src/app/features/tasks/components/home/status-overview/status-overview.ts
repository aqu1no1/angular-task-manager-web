import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { TaskSummary } from '@features/tasks/models/task-summary';

const SEGMENTS = [
  { key: 'pending', label: 'tasks.list.tabs.Pending', color: 'bg-[#A1A1AA]' },
  { key: 'inProgress', label: 'tasks.list.tabs.InProgress', color: 'bg-progress' },
  { key: 'completed', label: 'tasks.list.tabs.Completed', color: 'bg-done' },
  { key: 'cancelled', label: 'tasks.list.tabs.Cancelled', color: 'bg-[#E4E4E7]' },
] as const;

/**
 * "Visão geral" da Início: uma barra com a proporção de cada status e a
 * legenda com os números.
 *
 * O texto ao lado do título conta as concluídas entre as não canceladas. A
 * barra é decorativa, porque a legenda já traz os mesmos números em texto.
 *
 * @example
 * ```html
 * <app-status-overview [summary]="summary" />
 * ```
 */
@Component({
  selector: 'app-status-overview',
  imports: [TranslocoPipe],
  host: { class: 'block' },
  template: `
    <section
      aria-labelledby="overview-title"
      class="flex flex-col gap-3.5 rounded-card border border-line bg-surface px-6 py-5"
    >
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="overview-title" class="text-section">{{ 'tasks.home.overview' | transloco }}</h2>
        <span class="text-support text-ink-muted" data-testid="overview-text">
          {{
            'tasks.home.overviewCompleted'
              | transloco: { completed: summary().completed, total: active() }
          }}
          @if (summary().cancelled > 0) {
            · {{ 'tasks.home.overviewCancelled' | transloco: { count: summary().cancelled } }}
          }
        </span>
      </div>
      <div class="flex h-2.5 gap-0.75 overflow-hidden rounded-full" aria-hidden="true">
        @for (segment of segments; track segment.key) {
          @if (summary()[segment.key] > 0) {
            <span [class]="segment.color" [style.flex-grow]="summary()[segment.key]"></span>
          }
        }
      </div>
      <ul class="flex flex-wrap gap-x-5 gap-y-1.5 text-caption text-ink-2">
        @for (segment of segments; track segment.key) {
          <li class="inline-flex items-center gap-1.5">
            <span class="size-2 rounded-xs" [class]="segment.color" aria-hidden="true"></span>
            {{ segment.label | transloco }} {{ summary()[segment.key] }}
          </li>
        }
      </ul>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusOverview {
  /** Totais vindos de `/api/tasks/summary`. */
  readonly summary = input.required<TaskSummary>();

  protected readonly segments = SEGMENTS;
  protected readonly active = computed(() => this.summary().total - this.summary().cancelled);
}
