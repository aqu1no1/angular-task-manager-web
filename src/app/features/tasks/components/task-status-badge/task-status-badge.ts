import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { TaskStatus } from '@features/tasks/models/task';
import { Badge, BadgeTone } from '@shared/ui/badge/badge';
import { Icon } from '@shared/ui/icon/icon';

const TONES: Record<TaskStatus, BadgeTone> = {
  Pending: 'neutral',
  InProgress: 'info',
  Completed: 'success',
  Cancelled: 'muted',
};

/**
 * Badge com o status de uma tarefa.
 *
 * Cada status tem cor, texto e marcador próprios, para que a cor nunca seja a
 * única informação: pendente tem um círculo vazado, em andamento um ponto
 * cheio, concluída um check e cancelada um X. Tarefas arquivadas mostram o
 * badge "Arquivada" ao lado.
 *
 * @example
 * ```html
 * <app-task-status-badge [status]="task.status" [archived]="task.isArchived" />
 * ```
 */
@Component({
  selector: 'app-task-status-badge',
  imports: [Badge, Icon, TranslocoPipe],
  host: { class: 'inline-flex flex-wrap items-center gap-1.5' },
  template: `
    <app-badge [tone]="tone()">
      @switch (status()) {
        @case ('Pending') {
          <span
            class="size-1.5 rounded-full border-[1.5px] border-current"
            aria-hidden="true"
          ></span>
        }
        @case ('InProgress') {
          <span class="size-1.5 rounded-full bg-current" aria-hidden="true"></span>
        }
        @case ('Completed') {
          <app-icon name="check" [size]="12" [strokeWidth]="2.5" />
        }
        @case ('Cancelled') {
          <app-icon name="close" [size]="12" [strokeWidth]="2.5" />
        }
      }
      {{ 'tasks.status.' + status() | transloco }}
    </app-badge>
    @if (archived()) {
      <app-badge tone="accent">
        <app-icon name="archive" [size]="12" [strokeWidth]="2" />
        {{ 'tasks.status.archived' | transloco }}
      </app-badge>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskStatusBadge {
  /** Status vindo da API. */
  readonly status = input.required<TaskStatus>();
  /** Mostra também o badge "Arquivada". @default false */
  readonly archived = input(false);

  protected readonly tone = computed(() => TONES[this.status()]);
}
