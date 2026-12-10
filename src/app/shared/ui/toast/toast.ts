import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { Toast as ToastData } from '@core/notifications/toast.service';
import { Icon } from '@shared/ui/icon/icon';

/**
 * Notificação curta que aparece no canto da tela depois de uma ação.
 *
 * O tom `success` é escuro, com o ícone verde e uma ação opcional em texto,
 * como Desfazer ou Abrir, e é anunciado com `role="status"`. O tom `error` é
 * claro com borda vermelha, traz título e descrição, tem botão de fechar e é
 * anunciado com `role="alert"`. Quem decide quando o toast some é o
 * `ToastService`.
 *
 * @example
 * ```html
 * <app-toast [toast]="toast" (action)="toasts.runAction(toast.id)" (dismissed)="toasts.dismiss(toast.id)" />
 * ```
 */
@Component({
  selector: 'app-toast',
  imports: [Icon, TranslocoPipe],
  host: {
    '[attr.role]': "toast().tone === 'error' ? 'alert' : 'status'",
    '[class]': `toast().tone === 'error'
      ? 'pointer-events-auto flex w-full items-start gap-3 rounded-xl border border-danger-line bg-surface px-4 py-3 shadow-menu'
      : 'pointer-events-auto flex w-full items-center gap-3 rounded-xl bg-ink px-4 py-3 text-white shadow-toast'`,
  },
  template: `
    @if (toast().tone === 'error') {
      <app-icon name="alert" class="mt-0.5 text-danger" [strokeWidth]="2" />
      <span class="flex flex-1 flex-col gap-1">
        <span class="font-medium text-ink">{{ toast().message }}</span>
        @if (toast().description) {
          <span class="text-support text-ink-muted">{{ toast().description }}</span>
        }
      </span>
      <button
        type="button"
        class="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-ink-muted hover:bg-fill"
        [attr.aria-label]="'common.actions.close' | transloco"
        (click)="dismissed.emit()"
      >
        <app-icon name="close" />
      </button>
    } @else {
      <app-icon name="check" class="text-[#4ADE80]" [strokeWidth]="2.25" />
      <span class="flex-1">{{ toast().message }}</span>
      @if (toast().action; as toastAction) {
        <button
          type="button"
          class="cursor-pointer font-medium text-[#C7D2FE] hover:text-white"
          (click)="action.emit()"
        >
          {{ toastAction.label }}
        </button>
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Toast {
  /** Toast vindo do `ToastService`, com texto já traduzido. */
  readonly toast = input.required<ToastData>();
  /** Emitido ao clicar na ação do toast (Desfazer, Abrir). */
  readonly action = output<void>();
  /** Emitido ao clicar em fechar, só no tom `error`. */
  readonly dismissed = output<void>();
}
