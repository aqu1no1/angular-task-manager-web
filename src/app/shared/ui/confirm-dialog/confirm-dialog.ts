import { ChangeDetectionStrategy, Component, booleanAttribute, input, output } from '@angular/core';

import { Button } from '@shared/ui/button/button';
import { Modal } from '@shared/ui/modal/modal';

let nextId = 0;

/**
 * Confirmação de uma ação sem volta, como cancelar ou excluir uma tarefa, ou
 * descartar alterações.
 *
 * Abre como `alertdialog` com título, texto e dois botões: o de voltar à
 * esquerda, que recebe o foco, e o destrutivo à direita. `Esc` e o clique no
 * fundo valem como voltar. Com `loading`, o botão destrutivo mostra o spinner
 * e não aceita um segundo clique enquanto a API responde.
 *
 * @example
 * ```html
 * <app-confirm-dialog
 *   [open]="confirmingDelete()"
 *   [title]="'tasks.dialogs.delete.title' | transloco"
 *   [message]="'tasks.dialogs.delete.text' | transloco: { title: task.title }"
 *   [confirmLabel]="'common.actions.delete' | transloco"
 *   [cancelLabel]="'common.actions.back' | transloco"
 *   [loading]="deleting()"
 *   (confirmed)="delete()"
 *   (cancelled)="confirmingDelete.set(false)"
 * />
 * ```
 */
@Component({
  selector: 'app-confirm-dialog',
  imports: [Button, Modal],
  template: `
    <app-modal
      kind="alertdialog"
      [open]="open()"
      [labelledBy]="id + '-title'"
      [describedBy]="id + '-text'"
      (closed)="cancel()"
    >
      <div class="flex flex-col gap-2">
        <h2 [id]="id + '-title'" class="text-title">{{ title() }}</h2>
        <p [id]="id + '-text'" class="leading-[1.55] text-ink-2">{{ message() }}</p>
      </div>
      <div class="flex justify-end gap-2">
        <button appButton type="button" variant="secondary" data-autofocus (click)="cancel()">
          {{ cancelLabel() }}
        </button>
        <button
          appButton
          type="button"
          [variant]="destructive() ? 'danger-solid' : 'primary'"
          [loading]="loading()"
          (click)="confirmed.emit()"
        >
          {{ confirmLabel() }}
        </button>
      </div>
    </app-modal>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmDialog {
  /** Mostra a confirmação. */
  readonly open = input(false, { transform: booleanAttribute });
  /** Pergunta, já traduzida, como "Excluir tarefa?". */
  readonly title = input.required<string>();
  /** Consequência da ação, já traduzida. */
  readonly message = input.required<string>();
  /** Texto do botão que confirma, já traduzido. */
  readonly confirmLabel = input.required<string>();
  /** Texto do botão que volta, já traduzido. */
  readonly cancelLabel = input.required<string>();
  /** Usa o vermelho no botão que confirma. @default true */
  readonly destructive = input(true, { transform: booleanAttribute });
  /** Bloqueia os botões enquanto a ação roda. @default false */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Emite ao clicar no botão que confirma. */
  readonly confirmed = output<void>();
  /** Emite ao voltar, com o botão, `Esc` ou clique no fundo. */
  readonly cancelled = output<void>();

  protected readonly id = `confirm-${nextId++}`;

  protected cancel(): void {
    if (!this.loading()) this.cancelled.emit();
  }
}
