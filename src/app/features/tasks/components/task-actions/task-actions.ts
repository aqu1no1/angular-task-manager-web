import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import {
  TaskAction,
  TaskCommand,
  canDelete,
  canEdit,
  primaryAction,
} from '@features/tasks/domain/task-rules';
import { Task } from '@features/tasks/models/task';
import { PHONE_BOTTOM_BAR } from '@layout/bottom-bar/bottom-bar';
import { Button } from '@shared/ui/button/button';
import { Icon } from '@shared/ui/icon/icon';
import { IconName } from '@shared/ui/icon/icon-name';

const ICONS: Record<TaskAction, IconName> = {
  start: 'play',
  complete: 'check',
  archive: 'archive',
  unarchive: 'unarchive',
};

/**
 * Botões do cabeçalho do detalhe, conforme o status da tarefa.
 *
 * O principal é Iniciar, Concluir, Arquivar ou Desarquivar; Editar só aparece
 * em pendentes e em andamento, e Excluir some nas arquivadas. As regras vêm de
 * `task-rules.ts`. O componente só emite a escolha, sem chamar a API.
 *
 * Abaixo de 640 px, os botões ficam fixos no rodapé, com a ação principal
 * ocupando o espaço que sobra e Excluir só com o ícone.
 *
 * @example
 * ```html
 * <app-task-actions [task]="task" [busy]="commands.isBusy(task.id)" (command)="commands.request($event, task)" (edit)="openEdit()" />
 * ```
 */
@Component({
  selector: 'app-task-actions',
  imports: [Button, Icon, TranslocoPipe],
  host: { class: `flex flex-wrap gap-2 ${PHONE_BOTTOM_BAR}` },
  template: `
    @if (deletable()) {
      <button
        appButton
        type="button"
        variant="danger"
        class="max-sm:w-11 max-sm:px-0"
        [disabled]="busy()"
        [attr.aria-label]="'common.actions.delete' | transloco"
        (click)="command.emit('delete')"
      >
        <app-icon name="trash" /><span class="max-sm:hidden">{{
          'common.actions.delete' | transloco
        }}</span>
      </button>
    }
    @if (editable()) {
      <button appButton type="button" variant="secondary" [disabled]="busy()" (click)="edit.emit()">
        <app-icon name="edit" />{{ 'common.actions.edit' | transloco }}
      </button>
    }
    @if (primary(); as action) {
      <button
        appButton
        type="button"
        class="max-sm:flex-1"
        [loading]="busy()"
        (click)="command.emit(action)"
      >
        @if (!busy()) {
          <app-icon [name]="icons[action]" [strokeWidth]="2" />
        }
        {{ 'tasks.actions.' + action | transloco }}
      </button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskActions {
  /** Tarefa mostrada no detalhe. */
  readonly task = input.required<Task>();
  /** Se uma ação desta tarefa está esperando a API. @default false */
  readonly busy = input(false);
  /** Ação escolhida, ainda sem confirmação. */
  readonly command = output<TaskCommand>();
  /** Clique em Editar. */
  readonly edit = output<void>();

  protected readonly icons = ICONS;
  protected readonly primary = computed(() => primaryAction(this.task()));
  protected readonly editable = computed(() => canEdit(this.task()));
  protected readonly deletable = computed(() => canDelete(this.task()));
}
