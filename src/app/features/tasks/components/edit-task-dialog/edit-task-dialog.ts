import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

import { ToastService } from '@core/notifications/toast.service';
import { DiscardChanges } from '@features/tasks/components/discard-changes/discard-changes';
import { TaskForm } from '@features/tasks/components/task-form/task-form';
import { TaskApi } from '@features/tasks/data-access/task-api';
import { TaskSave } from '@features/tasks/data-access/task-save';
import { CanLeave } from '@features/tasks/guards/unsaved-changes.guard';
import { Task } from '@features/tasks/models/task';
import { CreateTaskRequest } from '@features/tasks/models/task-requests';
import { Button } from '@shared/ui/button/button';
import { Icon } from '@shared/ui/icon/icon';
import { Modal } from '@shared/ui/modal/modal';

/**
 * Modal de edição de uma tarefa, com o mesmo formulário da criação.
 *
 * Começa com os dados da tarefa no momento em que abre. Um 400 ou 409 aparece
 * dentro do modal, que continua aberto com o que foi digitado. Fechar com
 * alterações, por Cancelar, X, `Esc` ou clique no fundo, pede confirmação.
 * Quem usa cria o componente ao abrir e o remove em `saved` ou `closed`. No
 * celular, ocupa a tela inteira, com o X à esquerda do título.
 *
 * @example
 * ```html
 * @if (editing()) {
 *   <app-edit-task-dialog [task]="task" (saved)="onSaved($event)" (closed)="onClosed($event)" />
 * }
 * ```
 */
@Component({
  selector: 'app-edit-task-dialog',
  imports: [Button, DiscardChanges, Icon, Modal, TaskForm, TranslocoPipe],
  providers: [TaskSave],
  host: { class: 'contents', '(window:beforeunload)': 'onBeforeUnload($event)' },
  template: `
    <app-modal open flush width="600px" labelledBy="edit-title" (closed)="close()">
      <header
        class="flex items-start justify-between gap-4 px-6 pt-6 max-sm:flex-row-reverse max-sm:justify-end max-sm:gap-2 max-sm:px-2 max-sm:pt-2"
      >
        <div class="flex flex-col gap-1">
          <h2 id="edit-title" class="text-title">{{ 'tasks.edit.title' | transloco }}</h2>
          <p class="text-support text-ink-muted">{{ 'tasks.form.statusHint' | transloco }}</p>
        </div>
        <button
          appButton
          type="button"
          variant="ghost"
          size="icon"
          [attr.aria-label]="'common.actions.close' | transloco"
          (click)="close()"
        >
          <app-icon name="close" />
        </button>
      </header>
      <app-task-form
        [task]="initial()"
        [submitLabel]="'common.actions.saveChanges' | transloco"
        [saving]="save.saving()"
        [problem]="save.problem()"
        (submitted)="update($event)"
        (cancelled)="close()"
      />
    </app-modal>
    <app-discard-changes />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditTaskDialog implements CanLeave, OnInit {
  private readonly api = inject(TaskApi);
  private readonly toasts = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly form = viewChild.required(TaskForm);
  private readonly discard = viewChild.required(DiscardChanges);

  /** Tarefa a editar. */
  readonly task = input.required<Task>();
  /** Tarefa devolvida pela API depois de salvar. */
  readonly saved = output<Task>();
  /** Fechado sem salvar; `true` quando a API indicou que a tarefa mudou. */
  readonly closed = output<boolean>();

  protected readonly save = inject(TaskSave);
  protected readonly initial = signal<Task | null>(null);

  ngOnInit(): void {
    this.initial.set(this.task());
  }

  canLeave(): boolean | Promise<boolean> {
    return !this.form().hasChanges() || this.discard().ask();
  }

  protected async close(): Promise<void> {
    if (this.save.saving() || !(await this.canLeave())) return;
    const status = this.save.problem()?.status;
    this.closed.emit(status === 404 || status === 409);
  }

  protected update(request: CreateTaskRequest): void {
    this.save.run(this.api.update(this.task().id, request), (task) => {
      this.toasts.success(this.transloco.translate('tasks.toasts.saved'));
      this.saved.emit(task);
    });
  }

  protected onBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.form().hasChanges()) event.preventDefault();
  }
}
