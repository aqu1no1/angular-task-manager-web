import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  contentChild,
  forwardRef,
  input,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';

import { FieldControl } from '@shared/ui/field/field-control';
import { Icon } from '@shared/ui/icon/icon';

export interface SegmentedOption {
  value: string;
  label: string;
}

/**
 * Escolha única entre poucas opções lado a lado, como a prioridade da tarefa.
 *
 * São radios nativos em um `fieldset`, então as setas do teclado trocam a
 * opção e leitores de tela anunciam o grupo. Um `<ng-template>` projetado muda
 * o conteúdo de cada opção; sem ele, aparece o texto de `label`.
 *
 * @example
 * ```html
 * <app-segmented formControlName="priority" [label]="'tasks.form.priority' | transloco" [options]="priorities()" [required]="true">
 *   <ng-template let-option><app-priority-indicator [priority]="option.value" /></ng-template>
 * </app-segmented>
 * ```
 */
@Component({
  selector: 'app-segmented',
  imports: [Icon, NgTemplateOutlet],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Segmented), multi: true },
  ],
  host: { class: 'block' },
  template: `
    <fieldset
      class="m-0 min-w-0 border-0 p-0"
      [disabled]="disabled()"
      [attr.aria-describedby]="error() ? id + '-error' : null"
    >
      <legend class="mb-2 p-0 text-support font-medium">
        {{ label() }}
        @if (required()) {
          <span class="text-danger" aria-hidden="true">*</span>
        }
      </legend>
      <div class="grid auto-cols-fr grid-flow-col gap-2">
        @for (option of options(); track option.value) {
          <label
            class="flex h-11 min-w-0 cursor-pointer items-center gap-2.5 rounded-field border px-3.5 has-focus-visible:shadow-focus max-sm:gap-1.5 max-sm:px-2.5"
            [class]="
              option.value === current()
                ? 'border-accent bg-[#F7F7FF] font-medium'
                : 'border-line-strong bg-surface hover:bg-fill'
            "
          >
            <input
              type="radio"
              class="m-0 shrink-0 accent-accent focus-visible:shadow-none"
              [name]="id"
              [value]="option.value"
              [checked]="option.value === current()"
              (change)="change(option.value)"
              (blur)="touch()"
            />
            @if (content(); as template) {
              <ng-container
                [ngTemplateOutlet]="template"
                [ngTemplateOutletContext]="{ $implicit: option }"
              />
            } @else {
              {{ option.label }}
            }
          </label>
        }
      </div>
      @if (error()) {
        <span
          [id]="id + '-error'"
          class="mt-2 inline-flex items-center gap-1.5 text-support text-danger"
        >
          <app-icon name="alert" [size]="14" />{{ error() }}
        </span>
      }
    </fieldset>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Segmented extends FieldControl<string> {
  /** Opções com textos já traduzidos. */
  readonly options = input.required<readonly SegmentedOption[]>();

  protected readonly content = contentChild(TemplateRef);
  protected readonly empty = '';
}
