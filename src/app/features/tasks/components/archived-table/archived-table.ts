import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { LocalDatePipe } from '@core/i18n/local-date.pipe';
import { PriorityIndicator } from '@features/tasks/components/priority-indicator/priority-indicator';
import { TaskCommands } from '@features/tasks/data-access/task-commands';
import { Task } from '@features/tasks/models/task';
import { Button } from '@shared/ui/button/button';
import { Icon } from '@shared/ui/icon/icon';

const GRID = 'grid grid-cols-[minmax(0,1fr)_120px_180px_150px] items-center gap-4 px-5';

/**
 * Tabela de tarefas arquivadas: título, prioridade, quando foi concluída e
 * Desarquivar.
 *
 * Arquivadas são somente leitura, então Desarquivar é a única ação; ela passa
 * pelo `TaskCommands`, que mostra o toast com Ver. O título leva ao detalhe. Os
 * estados de carregando, vazio e erro ficam com a página.
 *
 * @example
 * ```html
 * <app-archived-table [tasks]="page.items" />
 * ```
 */
@Component({
  selector: 'app-archived-table',
  imports: [Button, Icon, LocalDatePipe, PriorityIndicator, RouterLink, TranslocoPipe],
  host: { class: 'block overflow-x-auto' },
  template: `
    <div role="table" class="min-w-180" [attr.aria-label]="'tasks.archived.tableLabel' | transloco">
      <div role="rowgroup">
        <div role="row" [class]="grid + ' h-11 bg-[#FAFAFB] text-caption font-medium text-ink-3'">
          <span role="columnheader">{{ 'tasks.list.columns.title' | transloco }}</span>
          <span role="columnheader">{{ 'tasks.list.columns.priority' | transloco }}</span>
          <span role="columnheader">{{ 'tasks.detail.completedAt' | transloco }}</span>
          <span role="columnheader" class="text-right">{{
            'tasks.list.columns.actions' | transloco
          }}</span>
        </div>
      </div>
      <div role="rowgroup">
        @for (task of tasks(); track task.id) {
          <div
            role="row"
            [class]="grid + ' border-t border-line-soft py-3.5'"
            data-testid="archived-row"
          >
            <div role="cell" class="min-w-0">
              <a
                [routerLink]="['/tasks', task.id]"
                class="flex min-w-0 flex-col gap-0.5 rounded-sm hover:text-accent"
              >
                <span class="truncate font-medium" [title]="task.title">{{ task.title }}</span>
                @if (task.description) {
                  <span class="truncate text-support text-ink-3">{{ task.description }}</span>
                }
              </a>
            </div>
            <div role="cell"><app-priority-indicator [priority]="task.priority" /></div>
            <div role="cell" class="text-support text-ink-2">
              {{ task.completedAt | localDate: 'dateTime' }}
            </div>
            <div role="cell" class="flex justify-end">
              <button
                appButton
                type="button"
                variant="secondary"
                size="sm"
                [loading]="commands.isBusy(task.id)"
                (click)="commands.request('unarchive', task)"
              >
                @if (!commands.isBusy(task.id)) {
                  <app-icon name="unarchive" [size]="14" />
                }
                {{ 'tasks.actions.unarchive' | transloco }}
              </button>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArchivedTable {
  protected readonly commands = inject(TaskCommands);

  /** Tarefas arquivadas da página atual. */
  readonly tasks = input.required<readonly Task[]>();

  protected readonly grid = GRID;
}
