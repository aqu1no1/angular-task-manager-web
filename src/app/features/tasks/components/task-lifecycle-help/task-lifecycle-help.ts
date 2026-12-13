import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { TaskStatusBadge } from '@features/tasks/components/task-status-badge/task-status-badge';
import { Icon } from '@shared/ui/icon/icon';

/**
 * Painel que explica o ciclo de vida de uma tarefa ao lado do formulário de
 * criação.
 *
 * Mostra as transições permitidas com os mesmos badges de status da lista e as
 * três regras que mais geram dúvida. É só informativo, sem ações.
 *
 * @example
 * ```html
 * <app-task-lifecycle-help />
 * ```
 */
@Component({
  selector: 'app-task-lifecycle-help',
  imports: [Icon, TaskStatusBadge, TranslocoPipe],
  host: { class: 'block' },
  template: `
    <aside
      aria-labelledby="lifecycle-help-title"
      class="flex flex-col gap-4.5 rounded-card border border-line bg-surface p-6"
    >
      <div class="flex flex-col gap-1">
        <h2 id="lifecycle-help-title" class="text-section">
          {{ 'tasks.lifecycle.title' | transloco }}
        </h2>
        <p class="text-support text-ink-muted">{{ 'tasks.lifecycle.allowed' | transloco }}</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <app-task-status-badge status="Pending" />
        <app-icon name="arrow-right" class="text-ink-3" />
        <app-task-status-badge status="InProgress" />
      </div>
      @for (status of finals; track status) {
        <div class="flex flex-wrap items-center gap-2 text-support text-ink-muted">
          {{ 'tasks.lifecycle.pendingOrInProgress' | transloco }}
          <app-icon name="arrow-right" class="text-ink-3" />
          <app-task-status-badge [status]="status" />
        </div>
      }
      <ul
        class="flex list-disc flex-col gap-2.5 border-t border-line-soft pt-4.5 pl-4 text-support text-ink-2 marker:text-ink-3"
      >
        @for (rule of rules; track rule) {
          <li>{{ rule | transloco }}</li>
        }
      </ul>
    </aside>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskLifecycleHelp {
  protected readonly finals = ['Completed', 'Cancelled'] as const;
  protected readonly rules = [
    'tasks.lifecycle.finalStates',
    'tasks.lifecycle.onlyCompletedArchive',
    'tasks.lifecycle.serverDate',
  ];
}
