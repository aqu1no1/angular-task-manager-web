import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';

import { CONTROL_CLASS, CONTROL_INVALID, CONTROL_VALID, Field } from '@shared/ui/field/field';
import { FieldControl } from '@shared/ui/field/field-control';

/**
 * Campo de texto de várias linhas para Reactive Forms, com contador, como a
 * descrição da tarefa (`36/2000`).
 *
 * Pode ser esticado na vertical. Como no `app-text-field`, o limite não trava a
 * digitação; quem mostra o erro é a validação do formulário.
 *
 * @example
 * ```html
 * <app-textarea formControlName="description" [label]="'tasks.form.description' | transloco" [max]="2000" [error]="descriptionError()" />
 * ```
 */
@Component({
  selector: 'app-textarea',
  imports: [Field],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Textarea), multi: true }],
  host: { class: 'block' },
  template: `
    <app-field
      [controlId]="id"
      [label]="label()"
      [required]="required()"
      [error]="error()"
      [length]="(current() ?? '').length"
      [max]="max()"
    >
      <textarea
        [id]="id"
        [class]="controlClass + ' resize-y py-2.5 ' + (error() ? invalid : valid)"
        [rows]="rows()"
        [placeholder]="placeholder()"
        [value]="current() ?? ''"
        [disabled]="disabled()"
        [attr.aria-required]="required()"
        [attr.aria-invalid]="error() ? true : null"
        [attr.aria-describedby]="error() ? id + '-error' : null"
        (input)="change($any($event.target).value)"
        (blur)="touch()"
      ></textarea>
    </app-field>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Textarea extends FieldControl<string> {
  /** Texto de exemplo, já traduzido. @default '' */
  readonly placeholder = input('');
  /** Limite mostrado no contador; `0` esconde o contador. @default 0 */
  readonly max = input(0);
  /** Altura inicial em linhas. @default 4 */
  readonly rows = input(4);

  protected readonly empty = '';
  protected readonly controlClass = CONTROL_CLASS;
  protected readonly valid = CONTROL_VALID;
  protected readonly invalid = CONTROL_INVALID;
}
