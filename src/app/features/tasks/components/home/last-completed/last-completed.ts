import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { LocalDatePipe } from '@core/i18n/local-date.pipe';
import { HomeBlockData } from '@features/tasks/data-access/home.store';
import { TaskCommands } from '@features/tasks/data-access/task-commands';
import { Button } from '@shared/ui/button/button';
import { Icon } from '@shared/ui/icon/icon';
import { Skeleton } from '@shared/ui/skeleton/skeleton';

/**
 * Faixa "Concluída por último" da Início, com o atalho para arquivar.
 *
 * Some quando não há concluídas fora do arquivo. Depois de arquivar, a próxima
 * concluída toma o lugar. Uma falha ao carregar aparece só nesta faixa.
 *
 * @example
 * ```html
 * <app-last-completed [data]="store.lastCompleted" />
 * ```
 */
@Component({
  selector: 'app-last-completed',
  imports: [Button, Icon, LocalDatePipe, RouterLink, Skeleton, TranslocoPipe],
  host: { class: 'block', '[class.hidden]': "data().state() === 'empty'" },
  template: `
    <section
      class="flex min-h-16 flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-surface px-5 py-4"
      [attr.aria-busy]="data().state() === 'loading'"
    >
      @switch (data().state()) {
        @case ('loading') {
          <app-skeleton width="40%" />
        }
        @case ('error') {
          <span role="alert" class="text-support text-ink-muted">
            {{ 'tasks.home.blockError' | transloco }}
          </span>
          <button appButton type="button" variant="secondary" size="sm" (click)="data().reload()">
            {{ 'common.actions.retry' | transloco }}
          </button>
        }
        @case ('success') {
          @if (task(); as item) {
            <p class="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 text-ink-2">
              <app-icon name="check" class="text-done" [strokeWidth]="2" />
              {{ 'tasks.home.lastCompleted' | transloco }}
              <a
                class="min-w-0 truncate rounded-sm font-medium text-ink hover:text-accent"
                [routerLink]="['/tasks', item.id]"
                >{{ item.title }}</a
              >
              <span>· {{ item.completedAt | localDate: 'dayMonth' }}</span>
            </p>
            <button
              appButton
              type="button"
              variant="secondary"
              size="sm"
              [loading]="commands.isBusy(item.id)"
              (click)="commands.request('archive', item)"
            >
              @if (!commands.isBusy(item.id)) {
                <app-icon name="archive" [size]="14" />
              }
              {{ 'tasks.actions.archive' | transloco }}
            </button>
          }
        }
      }
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LastCompleted {
  protected readonly commands = inject(TaskCommands);

  /** Última tarefa concluída e o estado da consulta. */
  readonly data = input.required<HomeBlockData>();

  protected readonly task = computed(() => this.data().tasks().at(0));
}
