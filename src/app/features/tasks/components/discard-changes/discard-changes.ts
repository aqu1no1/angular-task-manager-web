import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { ConfirmDialog } from '@shared/ui/confirm-dialog/confirm-dialog';

/**
 * Diálogo "Descartar alterações?", mostrado ao sair de um formulário com algo
 * digitado.
 *
 * `ask()` abre o diálogo e devolve uma promessa: `true` quando o usuário
 * descarta, `false` quando continua editando, com o botão, `Esc` ou clique no
 * fundo.
 *
 * @example
 * ```html
 * <app-discard-changes #discard />
 * ```
 */
@Component({
  selector: 'app-discard-changes',
  imports: [ConfirmDialog, TranslocoPipe],
  host: { class: 'contents' },
  template: `
    <app-confirm-dialog
      [open]="open()"
      [title]="'tasks.dialogs.unsaved.title' | transloco"
      [message]="'tasks.dialogs.unsaved.text' | transloco"
      [confirmLabel]="'tasks.dialogs.unsaved.discard' | transloco"
      [cancelLabel]="'tasks.dialogs.unsaved.keep' | transloco"
      (confirmed)="answer(true)"
      (cancelled)="answer(false)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiscardChanges {
  private resolve: ((discard: boolean) => void) | null = null;

  protected readonly open = signal(false);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.resolve?.(false));
  }

  ask(): Promise<boolean> {
    this.resolve?.(false);
    this.open.set(true);
    return new Promise((resolve) => {
      this.resolve = resolve;
    });
  }

  protected answer(discard: boolean): void {
    this.open.set(false);
    this.resolve?.(discard);
    this.resolve = null;
  }
}
