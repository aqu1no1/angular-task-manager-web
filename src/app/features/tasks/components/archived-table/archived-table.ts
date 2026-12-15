import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { LocalDatePipe } from '@core/i18n/local-date.pipe';
import { Viewport } from '@core/viewport/viewport';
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
 * estados de carregando, vazio e erro ficam com a página. Abaixo de 640 px,
 * cada tarefa vira um card com as mesmas informações.
 *
 * @example
 * ```html
 * <app-archived-table [tasks]="page.items" />
 * ```
 */
@Component({
  selector: 'app-archived-table',
  imports: [
    Button,
    Icon,
    LocalDatePipe,
    NgTemplateOutlet,
    PriorityIndicator,
    RouterLink,
    TranslocoPipe,
  ],
  host: { class: 'block overflow-x-auto' },
  template: `
    @if (viewport.phone()) {
      <ul class="flex flex-col gap-2" [attr.aria-label]="'tasks.archived.tableLabel' | transloco">
        @for (task of tasks(); track task.id) {
          <li
            class="flex flex-col gap-2 rounded-card border border-line bg-surface p-3.5"
            data-testid="archived-row"
          >
            <a
              [routerLink]="['/tasks', task.id]"
              class="line-clamp-2 rounded-sm py-2.5 font-medium wrap-anywhere"
              >{{ task.title }}</a
            >
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-support text-ink-2">
              <app-priority-indicator [priority]="task.priority" />
              <span>{{ task.completedAt | localDate: 'dateTime' }}</span>
            </div>
            <ng-container *ngTemplateOutlet="unarchive; context: { $implicit: task }" />
          </li>
        }
      </ul>
    } @else {
      <div
        role="table"
        class="min-w-180"
        [attr.aria-label]="'tasks.archived.tableLabel' | transloco"
      >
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
                <ng-container *ngTemplateOutlet="unarchive; context: { $implicit: task }" />
              </div>
            </div>
          }
        </div>
      </div>
    }
    <ng-template #unarchive let-task>
      <button
        appButton
        type="button"
        variant="secondary"
        size="sm"
        class="max-sm:self-end"
        [loading]="commands.isBusy(task.id)"
        (click)="commands.request('unarchive', task)"
      >
        @if (!commands.isBusy(task.id)) {
          <app-icon name="unarchive" [size]="14" />
        }
        {{ 'tasks.actions.unarchive' | transloco }}
      </button>
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArchivedTable {
  protected readonly commands = inject(TaskCommands);
  protected readonly viewport = inject(Viewport);

  /** Tarefas arquivadas da página atual. */
  readonly tasks = input.required<readonly Task[]>();

  protected readonly grid = GRID;
}
