import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { LocalDatePipe } from '@core/i18n/local-date.pipe';
import { formatUtc } from '@core/time/utc-date-time';
import { Task } from '@features/tasks/models/task';

/**
 * Cartão "Detalhes" da tarefa: id, status, prioridade, prazo e datas.
 *
 * As datas aparecem no horário local e no formato do idioma ativo; o prazo e a
 * conclusão mostram também o valor em UTC, como a API devolve. O que não existe
 * vira um travessão ou "Sem prazo".
 *
 * @example
 * ```html
 * <app-task-details-card [task]="task" />
 * ```
 */
@Component({
  selector: 'app-task-details-card',
  imports: [LocalDatePipe, TranslocoPipe],
  host: { class: 'block' },
  template: `
    <aside
      aria-labelledby="details-title"
      class="flex flex-col gap-4 rounded-card border border-line bg-surface p-6"
    >
      <h2 id="details-title" class="text-section">{{ 'tasks.detail.details' | transloco }}</h2>
      <dl class="flex flex-col gap-3.5 text-support [&_dt]:text-ink-3">
        <div class="flex flex-col gap-1 border-b border-line-soft pb-3.5">
          <dt>ID</dt>
          <dd class="font-mono text-caption wrap-anywhere">{{ task().id }}</dd>
        </div>
        <div class="flex justify-between gap-3">
          <dt>{{ 'tasks.list.columns.status' | transloco }}</dt>
          <dd class="font-medium">{{ 'tasks.status.' + task().status | transloco }}</dd>
        </div>
        <div class="flex justify-between gap-3">
          <dt>{{ 'tasks.form.priority' | transloco }}</dt>
          <dd class="font-medium">{{ 'tasks.priority.' + task().priority | transloco }}</dd>
        </div>
        <div class="flex justify-between gap-3 border-b border-line-soft pb-3.5">
          <dt>{{ 'tasks.form.dueDate' | transloco }}</dt>
          <dd class="text-right">
            @if (task().dueDate; as date) {
              <span class="block font-medium">{{ date | localDate: 'dateTime' }}</span>
              <span class="font-mono text-[11px] text-ink-3">{{ utc(date) }}</span>
            } @else {
              <span class="text-ink-3">{{ 'common.noDueDate' | transloco }}</span>
            }
          </dd>
        </div>
        <div class="flex justify-between gap-3">
          <dt>{{ 'tasks.detail.createdAt' | transloco }}</dt>
          <dd>{{ task().createdAt | localDate: 'dateTime' }}</dd>
        </div>
        <div class="flex justify-between gap-3">
          <dt>{{ 'tasks.detail.updatedAt' | transloco }}</dt>
          <dd>{{ task().updatedAt | localDate: 'dateTime' }}</dd>
        </div>
        <div class="flex justify-between gap-3">
          <dt>{{ 'tasks.detail.completedAt' | transloco }}</dt>
          <dd class="text-right" data-testid="completed-at">
            @if (task().completedAt; as date) {
              <span class="block">{{ date | localDate: 'dateTime' }}</span>
              <span class="font-mono text-[11px] text-ink-3">{{ utc(date) }}</span>
            } @else {
              <span class="text-ink-3">—</span>
            }
          </dd>
        </div>
        <div class="flex justify-between gap-3">
          <dt>{{ 'tasks.detail.archived' | transloco }}</dt>
          <dd data-testid="archived">
            {{ (task().isArchived ? 'common.yes' : 'common.no') | transloco }}
          </dd>
        </div>
      </dl>
    </aside>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskDetailsCard {
  /** Tarefa mostrada no detalhe. */
  readonly task = input.required<Task>();

  protected readonly utc = formatUtc;
}
