import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

import { Icon } from '@shared/ui/icon/icon';

/**
 * Campo de busca com a lupa à esquerda e um rótulo só para leitores de tela.
 *
 * Emite `valueChange` a cada tecla; quem usa decide se espera o usuário parar
 * de digitar antes de buscar. O texto é limitado a `maxLength` caracteres.
 *
 * @example
 * ```html
 * <app-search-field
 *   [label]="'tasks.list.searchLabel' | transloco"
 *   [placeholder]="'tasks.list.search' | transloco"
 *   [value]="search()"
 *   (valueChange)="search$.next($event)"
 * />
 * ```
 */
@Component({
  selector: 'app-search-field',
  imports: [Icon],
  host: { class: 'block' },
  template: `
    <label class="relative flex items-center">
      <span class="sr-only">{{ label() }}</span>
      <app-icon name="search" class="pointer-events-none absolute left-3 text-ink-3" />
      <input
        type="search"
        class="h-10 w-full rounded-field border border-line-strong bg-surface pr-3 pl-9 text-ink placeholder:text-ink-3"
        [placeholder]="placeholder()"
        [attr.maxlength]="maxLength()"
        [value]="value()"
        (input)="value.set($any($event.target).value)"
      />
    </label>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchField {
  /** Rótulo lido por leitores de tela, já traduzido. */
  readonly label = input.required<string>();
  /** Texto de exemplo dentro do campo, já traduzido. @default '' */
  readonly placeholder = input('');
  /** Texto do campo. @default '' */
  readonly value = model('');
  /** Limite de caracteres. @default 100 */
  readonly maxLength = input(100);
}
