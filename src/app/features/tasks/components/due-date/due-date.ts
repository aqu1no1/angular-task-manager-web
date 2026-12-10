import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { LocalDatePipe } from '@core/i18n/local-date.pipe';
import { Icon } from '@shared/ui/icon/icon';

/**
 * Prazo de uma tarefa na lista, no formato curto do idioma ativo.
 *
 * Sem prazo, mostra "Sem prazo" em cinza. Atrasada, mostra o alerta e o dia em
 * laranja, como "20 out · atrasada". Nos demais casos, mostra o calendário e a
 * data completa; tarefas finalizadas usam o cinza mais claro.
 *
 * @example
 * ```html
 * <app-due-date [date]="task.dueDate" [overdue]="task.isOverdue" [muted]="task.status === 'Completed'" />
 * ```
 */
@Component({
  selector: 'app-due-date',
  imports: [Icon, LocalDatePipe, TranslocoPipe],
  host: {
    class: 'inline-flex items-center gap-1.5 text-support',
    '[class.text-ink-3]': "variant() === 'none' || variant() === 'muted'",
    '[class.text-ink-2]': "variant() === 'normal'",
    '[class.text-warning]': "variant() === 'overdue'",
    '[class.font-medium]': "variant() === 'overdue'",
  },
  template: `
    @switch (variant()) {
      @case ('none') {
        {{ 'common.noDueDate' | transloco }}
      }
      @case ('overdue') {
        <app-icon name="alert" [size]="14" [strokeWidth]="2" />
        {{ 'tasks.dueDate.overdue' | transloco: { date: (date() | localDate: 'dayMonth') } }}
      }
      @default {
        <app-icon name="calendar" [size]="14" />
        {{ date() | localDate }}
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DueDate {
  /** Prazo em ISO 8601 vindo da API; `null` quando a tarefa não tem prazo. */
  readonly date = input.required<string | null>();
  /** Se a API marcou a tarefa como atrasada. @default false */
  readonly overdue = input(false);
  /** Usa o cinza claro, para tarefas concluídas ou canceladas. @default false */
  readonly muted = input(false);

  protected readonly variant = computed(() => {
    if (!this.date()) return 'none';
    if (this.overdue()) return 'overdue';
    return this.muted() ? 'muted' : 'normal';
  });
}
