import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { Icon } from '@shared/ui/icon/icon';

export const CONTROL_CLASS =
  'w-full rounded-field border bg-surface px-3 text-ink placeholder:text-ink-3 disabled:cursor-not-allowed disabled:bg-disabled';
export const CONTROL_VALID = 'border-line-strong';
export const CONTROL_INVALID = 'border-danger ring-3 ring-danger-ring';

/**
 * Moldura dos campos de formulário: rótulo, contador, o controle projetado e a
 * mensagem de erro.
 *
 * O rótulo aponta para o controle de id `controlId` e mostra o asterisco ou
 * "opcional". Com `max`, o contador fica vermelho quando há erro. A mensagem
 * tem o id `<controlId>-error`, que o controle usa em `aria-describedby`.
 *
 * @example
 * ```html
 * <app-field controlId="title" [label]="'tasks.form.title' | transloco" [length]="value.length" [max]="100" required>
 *   <input id="title" aria-describedby="title-error" />
 * </app-field>
 * ```
 */
@Component({
  selector: 'app-field',
  imports: [Icon, TranslocoPipe],
  host: { class: 'flex flex-col gap-2' },
  template: `
    <div class="flex items-baseline justify-between gap-3">
      <label [attr.for]="controlId()" class="text-support font-medium">
        {{ label() }}
        @if (required()) {
          <span class="text-danger" aria-hidden="true">*</span>
        } @else {
          <span class="font-normal text-ink-3">· {{ 'common.optional' | transloco }}</span>
        }
      </label>
      @if (max()) {
        <span
          class="font-mono text-caption"
          [class]="error() ? 'text-danger' : 'text-ink-3'"
          aria-hidden="true"
          data-testid="field-counter"
          >{{ counter() }}</span
        >
      }
    </div>
    <ng-content />
    @if (error()) {
      <span
        [id]="controlId() + '-error'"
        class="inline-flex items-center gap-1.5 text-support text-danger"
      >
        <app-icon name="alert" [size]="14" />{{ error() }}
      </span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Field {
  /** Id do controle projetado, ligado ao rótulo e à mensagem de erro. */
  readonly controlId = input.required<string>();
  /** Rótulo, já traduzido. */
  readonly label = input.required<string>();
  /** Troca "opcional" pelo asterisco. @default false */
  readonly required = input(false);
  /** Mensagem de erro, já traduzida. @default '' */
  readonly error = input('');
  /** Quantidade de caracteres digitados. @default 0 */
  readonly length = input(0);
  /** Limite mostrado no contador; `0` esconde o contador. @default 0 */
  readonly max = input(0);

  protected readonly counter = computed(() => `${this.length()}/${this.max()}`);
}
