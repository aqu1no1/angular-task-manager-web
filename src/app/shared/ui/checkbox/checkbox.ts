import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

/**
 * Caixa de seleção nativa dentro de uma caixa clicável com o texto, como
 * "Somente atrasadas" nos filtros.
 *
 * Toda a caixa é o `<label>`, então clicar no texto também marca. O estado sai
 * em `checkedChange`.
 *
 * @example
 * ```html
 * <app-checkbox
 *   [label]="'tasks.list.onlyOverdue' | transloco"
 *   [checked]="filters().overdue"
 *   (checkedChange)="onOverdue($event)"
 * />
 * ```
 */
@Component({
  selector: 'app-checkbox',
  host: { class: 'block' },
  template: `
    <label
      class="inline-flex h-10 cursor-pointer items-center gap-2 rounded-field border border-line-strong bg-surface px-3.5 text-ink focus-within:border-accent"
    >
      <input
        type="checkbox"
        class="m-0 size-4 cursor-pointer accent-ink"
        [checked]="checked()"
        (change)="checked.set($any($event.target).checked)"
      />
      {{ label() }}
    </label>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Checkbox {
  /** Texto ao lado da caixa, já traduzido. */
  readonly label = input.required<string>();
  /** Se a caixa está marcada. @default false */
  readonly checked = model(false);
}
