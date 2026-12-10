import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';

import { CONTROL_CLASS, CONTROL_INVALID, CONTROL_VALID, Field } from '@shared/ui/field/field';
import { FieldControl } from '@shared/ui/field/field-control';

/**
 * Campo de texto de uma linha para Reactive Forms, com rótulo, contador e erro.
 *
 * O limite não trava a digitação: passar dele só muda o contador e deixa a
 * validação do formulário mostrar a mensagem, para não cortar um texto colado.
 *
 * @example
 * ```html
 * <app-text-field formControlName="title" [label]="'tasks.form.title' | transloco" [max]="100" [error]="titleError()" [required]="true" />
 * ```
 */
@Component({
  selector: 'app-text-field',
  imports: [Field],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => TextField), multi: true },
  ],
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
      <input
        type="text"
        autocomplete="off"
        [id]="id"
        [class]="controlClass + ' h-10 ' + (error() ? invalid : valid)"
        [placeholder]="placeholder()"
        [value]="current() ?? ''"
        [disabled]="disabled()"
        [attr.aria-required]="required()"
        [attr.aria-invalid]="error() ? true : null"
        [attr.aria-describedby]="error() ? id + '-error' : null"
        (input)="change($any($event.target).value)"
        (blur)="touch()"
      />
    </app-field>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TextField extends FieldControl<string> {
  /** Texto de exemplo, já traduzido. @default '' */
  readonly placeholder = input('');
  /** Limite mostrado no contador; `0` esconde o contador. @default 0 */
  readonly max = input(0);

  protected readonly empty = '';
  protected readonly controlClass = CONTROL_CLASS;
  protected readonly valid = CONTROL_VALID;
  protected readonly invalid = CONTROL_INVALID;
}
