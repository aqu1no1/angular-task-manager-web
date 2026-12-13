import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { TaskCommands } from '@features/tasks/data-access/task-commands';
import { ConfirmDialog } from '@shared/ui/confirm-dialog/confirm-dialog';

/**
 * Confirmação de cancelar e de excluir uma tarefa, pedida pelo `TaskCommands`.
 *
 * Cada página que oferece essas ações inclui um. O diálogo mostra o título da
 * tarefa, só chama a API depois de confirmar, fica em carregamento até a
 * resposta e fecha sozinho. Sair da página descarta a confirmação aberta.
 *
 * @example
 * ```html
 * <app-task-confirmations />
 * ```
 */
@Component({
  selector: 'app-task-confirmations',
  imports: [ConfirmDialog, TranslocoPipe],
  host: { class: 'contents' },
  template: `
    @if (commands.confirmation(); as confirmation) {
      <app-confirm-dialog
        open
        [title]="'tasks.dialogs.' + confirmation.command + '.title' | transloco"
        [message]="
          'tasks.dialogs.' + confirmation.command + '.text'
            | transloco: { title: confirmation.task.title }
        "
        [confirmLabel]="
          (confirmation.command === 'delete' ? 'common.actions.delete' : 'tasks.actions.cancel')
            | transloco
        "
        [cancelLabel]="'common.actions.back' | transloco"
        [loading]="commands.isBusy(confirmation.task.id)"
        (confirmed)="commands.confirm()"
        (cancelled)="commands.dismiss()"
      />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskConfirmations {
  protected readonly commands = inject(TaskCommands);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.commands.dismiss());
  }
}
