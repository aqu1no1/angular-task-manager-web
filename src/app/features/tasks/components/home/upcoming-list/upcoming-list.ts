import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { LanguageService } from '@core/i18n/language.service';
import { relativeDay } from '@core/time/relative-time';
import { HomeBlock } from '@features/tasks/components/home/home-block/home-block';
import { HomeBlockData } from '@features/tasks/data-access/home.store';

/**
 * Bloco "Próximos prazos" da Início, com as tarefas abertas que vencem antes.
 *
 * Cada linha mostra o dia em um pequeno calendário e quantos dias faltam, no
 * idioma ativo, e leva ao detalhe. Ver todas abre a lista ordenada por prazo.
 *
 * @example
 * ```html
 * <app-upcoming-list [data]="store.upcoming" [now]="now" />
 * ```
 */
@Component({
  selector: 'app-upcoming-list',
  imports: [HomeBlock, RouterLink, TranslocoPipe],
  host: { class: 'block min-w-0' },
  template: `
    <app-home-block
      class="h-full"
      icon="calendar"
      [title]="'tasks.home.upcoming' | transloco"
      [state]="data().state()"
      [emptyText]="'tasks.home.upcomingEmpty' | transloco"
      [linkLabel]="'tasks.home.seeAll' | transloco"
      [linkParams]="{ sort: 'DueDate' }"
      (retry)="data().reload()"
    >
      @for (row of rows(); track row.task.id) {
        <a
          [routerLink]="['/tasks', row.task.id]"
          class="flex items-center gap-3.5 px-5 py-3.5 -outline-offset-2 hover:bg-fill focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span
            class="flex w-11 shrink-0 flex-col items-center rounded-field border border-line bg-surface py-1"
            aria-hidden="true"
          >
            <span class="text-[10px] leading-3 font-semibold text-ink-3 uppercase">{{
              row.month
            }}</span>
            <span class="text-base leading-5 font-semibold">{{ row.day }}</span>
          </span>
          <span class="flex min-w-0 flex-1 flex-col gap-0.5">
            <span class="truncate font-medium">{{ row.task.title }}</span>
            <span class="text-caption text-ink-3">
              {{ 'tasks.status.' + row.task.status | transloco }} ·
              {{ 'tasks.priority.' + row.task.priority | transloco }} · {{ row.relative }}
            </span>
          </span>
        </a>
      }
    </app-home-block>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UpcomingList {
  private readonly language = inject(LanguageService);

  /** Próximas tarefas a vencer e o estado da consulta. */
  readonly data = input.required<HomeBlockData>();
  /** Momento usado para calcular os dias que faltam. */
  readonly now = input.required<Date>();

  protected readonly rows = computed(() => {
    const lang = this.language.current();
    const month = new Intl.DateTimeFormat(lang, { month: 'short' });
    return this.data()
      .tasks()
      .map((task) => {
        const date = new Date(task.dueDate ?? 0);
        return {
          task,
          month: month.format(date).replace('.', ''),
          day: String(date.getDate()).padStart(2, '0'),
          relative: relativeDay(date.toISOString(), this.now(), lang),
        };
      });
  });
}
