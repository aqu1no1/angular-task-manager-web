import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { ApiError, apiErrorMessageKey } from '@core/http/api-error';
import { Icon } from '@shared/ui/icon/icon';

/**
 * Alerta vermelho para um problema devolvido pela API.
 *
 * Mostra um título opcional em negrito, a mensagem traduzida pelo `code` do
 * `ProblemDetails` (ou, sem ele, pelo status HTTP) e uma linha em fonte mono
 * com status, código e `traceId`, para quem precisa investigar. O `detail` em
 * inglês da API nunca aparece. É anunciado com `role="alert"`.
 *
 * @example
 * ```html
 * @if (saveError(); as problem) {
 *   <app-alert [problem]="problem" [title]="'tasks.edit.saveFailed' | transloco" />
 * }
 * ```
 */
@Component({
  selector: 'app-alert',
  imports: [Icon, TranslocoPipe],
  host: {
    role: 'alert',
    class:
      'flex items-start gap-2.5 rounded-field border border-danger-line bg-danger-soft px-3.5 py-3 text-support text-danger-strong',
  },
  template: `
    <app-icon name="alert" class="mt-0.5" />
    <span class="flex flex-col gap-0.5">
      <span>
        @if (title()) {
          <strong class="font-semibold">{{ title() }}</strong>
        }
        {{ messageKey() | transloco }}
      </span>
      @if (technical()) {
        <span class="font-mono text-[11px]" data-testid="alert-technical">{{ technical() }}</span>
      }
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Alert {
  /** Erro já convertido pelo `error.interceptor`. */
  readonly problem = input.required<ApiError>();
  /** Frase curta antes da mensagem, como "Não foi possível salvar.", já traduzida. @default '' */
  readonly title = input('');

  protected readonly messageKey = computed(() => apiErrorMessageKey(this.problem()));
  protected readonly technical = computed(() => {
    const problem = this.problem();
    if (problem.isNetworkError) return '';
    return [
      String(problem.status),
      problem.code,
      problem.traceId ? `traceId ${problem.traceId}` : undefined,
    ]
      .filter(Boolean)
      .join(' · ');
  });
}
