import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { LanguageService } from '@core/i18n/language.service';
import { relativeDay } from '@core/time/relative-time';
import { HomeBlock } from '@features/tasks/components/home/home-block/home-block';
import { HomeBlockData } from '@features/tasks/data-access/home.store';

/**
 * Bloco "Precisam de atenção" da Início, com as tarefas atrasadas há mais tempo.
 *
 * Cada linha leva ao detalhe e mostra há quantos dias o prazo passou, no idioma
 * ativo. Ver atrasadas abre a lista já filtrada.
 *
 * @example
 * ```html
 * <app-attention-list [data]="store.attention" [now]="now" />
 * ```
 */
@Component({
  selector: 'app-attention-list',
  imports: [HomeBlock, RouterLink, TranslocoPipe],
  host: { class: 'block min-w-0' },
  template: `
    <app-home-block
      class="h-full"
      icon="alert"
      [title]="'tasks.home.attention' | transloco"
      [state]="data().state()"
      [emptyText]="'tasks.home.attentionEmpty' | transloco"
      [linkLabel]="'tasks.home.seeOverdue' | transloco"
      [linkParams]="{ overdue: true }"
      (retry)="data().reload()"
    >
      @for (task of data().tasks(); track task.id) {
        <a
          [routerLink]="['/tasks', task.id]"
          class="flex items-center gap-3 px-5 py-3.5 -outline-offset-2 hover:bg-fill focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span class="flex min-w-0 flex-1 flex-col gap-0.5">
            <span class="truncate font-medium">{{ task.title }}</span>
            <span class="text-caption text-ink-3">
              {{ 'tasks.status.' + task.status | transloco }} ·
              {{ 'tasks.priority.' + task.priority | transloco }}
            </span>
          </span>
          <span class="text-support font-medium whitespace-nowrap text-warning">
            {{ relative(task.dueDate) }}
          </span>
        </a>
      }
    </app-home-block>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AttentionList {
  private readonly language = inject(LanguageService);

  /** Tarefas atrasadas e o estado da consulta. */
  readonly data = input.required<HomeBlockData>();
  /** Momento usado para calcular os dias de atraso. */
  readonly now = input.required<Date>();

  protected relative(date: string | null): string {
    return date ? relativeDay(date, this.now(), this.language.current()) : '';
  }
}
