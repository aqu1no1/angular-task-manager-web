import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

export interface SelectOption {
  value: string;
  label: string;
}

/**
 * Lista de opções nativa com o rótulo dentro da mesma caixa, como "Prioridade
 * Todas" e "Ordenar Mais recentes" nos filtros.
 *
 * Usa o `<select>` do navegador, que já funciona com teclado e leitores de
 * tela, e só ajusta a aparência. A opção escolhida sai em `valueChange`.
 *
 * @example
 * ```html
 * <app-select
 *   [label]="'tasks.list.priority' | transloco"
 *   [options]="priorityOptions()"
 *   [value]="filters().priority ?? ''"
 *   (valueChange)="onPriority($event)"
 * />
 * ```
 */
@Component({
  selector: 'app-select',
  host: { class: 'block' },
  template: `
    <label
      class="inline-flex h-10 items-center gap-2 rounded-field border border-line-strong bg-surface pr-1 pl-3 text-ink-muted focus-within:border-accent"
    >
      {{ label() }}
      <select
        class="h-9.5 cursor-pointer border-0 bg-transparent pr-2 font-medium text-ink focus-visible:shadow-none"
        [value]="value()"
        (change)="value.set($any($event.target).value)"
      >
        @for (option of options(); track option.value) {
          <option [value]="option.value" [selected]="option.value === value()">
            {{ option.label }}
          </option>
        }
      </select>
    </label>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Select {
  /** Rótulo visível antes do valor, já traduzido. */
  readonly label = input.required<string>();
  /** Opções com textos já traduzidos. */
  readonly options = input.required<readonly SelectOption[]>();
  /** Valor da opção escolhida. @default '' */
  readonly value = model('');
}
