import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { translateSignal } from '@jsverse/transloco';

import { ToastService } from '@core/notifications/toast.service';
import { Toast } from './toast';

/**
 * Pilha de toasts no canto inferior direito, alimentada pelo `ToastService`.
 *
 * Fica no `app-shell`, fora das páginas, para que um toast sobreviva à troca
 * de rota (por exemplo, "Tarefa criada" ao voltar para a lista). Não captura
 * cliques fora dos próprios toasts.
 *
 * @example
 * ```html
 * <app-toast-region />
 * ```
 */
@Component({
  selector: 'app-toast-region',
  imports: [Toast],
  host: {
    class:
      'pointer-events-none fixed right-6 bottom-6 z-50 flex w-[calc(100%-3rem)] max-w-110 flex-col gap-3 max-sm:right-4 max-sm:bottom-[calc(5.5rem+env(safe-area-inset-bottom))] max-sm:w-[calc(100%-2rem)]',
    role: 'region',
    '[attr.aria-label]': 'label()',
  },
  template: `
    @for (toast of toasts.toasts(); track toast.id) {
      <app-toast
        [toast]="toast"
        (action)="toasts.runAction(toast.id)"
        (dismissed)="toasts.dismiss(toast.id)"
      />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastRegion {
  protected readonly toasts = inject(ToastService);
  protected readonly label = translateSignal('common.notifications');
}
