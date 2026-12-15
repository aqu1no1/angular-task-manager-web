import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
  output,
} from '@angular/core';

import { FocusTrap } from './focus-trap';

/**
 * Janela modal centralizada sobre um fundo escurecido.
 *
 * Abaixo de 640 px, o `dialog` ocupa a tela inteira; o `alertdialog` continua
 * centralizado, porque é curto e só pede uma confirmação.
 *
 * Só existe no DOM enquanto `open` é verdadeiro. Ao abrir, leva o foco para o
 * elemento marcado com `data-autofocus` ou para o primeiro campo ou botão, e
 * prende o `Tab` dentro da janela; ao fechar, devolve o foco a quem estava com
 * ele antes. `Esc` e o clique no fundo emitem `closed`; quem usa decide se
 * fecha de fato, o que permite pedir confirmação antes de descartar alterações.
 *
 * @example
 * ```html
 * <app-modal [open]="editing()" labelledBy="edit-title" (closed)="editing.set(false)">
 *   <h2 id="edit-title" class="text-title">{{ 'common.actions.edit' | transloco }}</h2>
 *   <app-task-form [task]="task()" />
 * </app-modal>
 * ```
 */
@Component({
  selector: 'app-modal',
  imports: [FocusTrap],
  template: `
    @if (open()) {
      <div
        data-testid="modal-backdrop"
        class="fixed inset-0 z-40 flex items-center justify-center bg-ink/36 p-6"
        [class]="kind() === 'dialog' ? 'max-sm:p-0' : ''"
        (click)="onBackdrop($event)"
      >
        <div
          appFocusTrap
          aria-modal="true"
          [attr.role]="kind()"
          [attr.aria-labelledby]="labelledBy() || null"
          [attr.aria-describedby]="describedBy() || null"
          class="flex max-h-full w-full flex-col overflow-y-auto rounded-modal bg-surface shadow-modal outline-none"
          [class]="panelClass()"
          [style.max-width]="width()"
          (keydown.escape)="onEscape($event)"
        >
          <ng-content />
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Modal {
  /** Mostra a janela. */
  readonly open = input(false, { transform: booleanAttribute });
  /** Id do título dentro da janela, ligado por `aria-labelledby`. @default '' */
  readonly labelledBy = input('');
  /** Id do texto de apoio, ligado por `aria-describedby`. @default '' */
  readonly describedBy = input('');
  /** `alertdialog` para confirmações que interrompem o fluxo. @default 'dialog' */
  readonly kind = input<'dialog' | 'alertdialog'>('dialog');
  /** Largura máxima em qualquer unidade CSS. @default '440px' */
  readonly width = input('440px');
  /** Tira o espaço interno, para conteúdos com rodapé próprio. @default false */
  readonly flush = input(false, { transform: booleanAttribute });
  /** Emite quando o usuário pede para fechar com `Esc` ou clique no fundo. */
  readonly closed = output<void>();

  protected readonly panelClass = computed(() => {
    const padding = this.flush() ? '' : 'gap-4 p-6';
    const fullScreen =
      this.kind() === 'dialog' ? 'max-sm:h-full max-sm:max-w-none! max-sm:rounded-none' : '';
    return `${padding} ${fullScreen}`.trim();
  });

  protected onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.closed.emit();
  }

  protected onEscape(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.closed.emit();
  }
}
