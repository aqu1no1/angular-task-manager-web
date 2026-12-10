import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  forwardRef,
  signal,
  viewChild,
} from '@angular/core';
import { NG_VALIDATORS, NG_VALUE_ACCESSOR, ValidationErrors, Validator } from '@angular/forms';
import { TranslocoPipe } from '@jsverse/transloco';

import { formatUtc, localInputToUtc, utcToLocalInput } from '@core/time/utc-date-time';
import { CONTROL_CLASS, CONTROL_INVALID, CONTROL_VALID, Field } from '@shared/ui/field/field';
import { FieldControl } from '@shared/ui/field/field-control';

/**
 * Data e hora para Reactive Forms, digitadas no horário local e guardadas em UTC.
 *
 * O valor do formulário é uma data ISO 8601 em UTC, ou `null` sem data; abaixo
 * do campo aparece o valor que vai para a API. Enquanto o usuário não mexe, o
 * valor original é mantido como veio. Uma data pela metade deixa o controle
 * com o erro `incomplete`, em vez de ser enviada como vazia.
 *
 * @example
 * ```html
 * <app-date-time-field formControlName="dueDate" [label]="'tasks.form.dueDate' | transloco" [error]="dueDateError()" />
 * ```
 */
@Component({
  selector: 'app-date-time-field',
  imports: [Field, TranslocoPipe],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DateTimeField), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => DateTimeField), multi: true },
  ],
  host: { class: 'block' },
  template: `
    <app-field [controlId]="id" [label]="label()" [required]="required()" [error]="error()">
      <input
        #input
        type="datetime-local"
        max="9999-12-31T23:59"
        [id]="id"
        [class]="controlClass + ' h-10 ' + (error() ? invalid : valid)"
        [value]="local()"
        [disabled]="disabled()"
        [attr.aria-required]="required()"
        [attr.aria-invalid]="error() ? true : null"
        [attr.aria-describedby]="error() ? id + '-error' : utc() ? id + '-utc' : null"
        (input)="onInput()"
        (blur)="onBlur()"
      />
      @if (utc()) {
        <span [id]="id + '-utc'" class="text-caption text-ink-3" data-testid="utc">
          {{ 'common.sentInUtc' | transloco }} <span class="font-mono">{{ utc() }}</span>
        </span>
      }
    </app-field>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DateTimeField extends FieldControl<string | null> implements Validator {
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');
  private incomplete = false;
  private onValidatorChange: () => void = () => undefined;

  protected readonly empty = null;
  protected readonly controlClass = CONTROL_CLASS;
  protected readonly valid = CONTROL_VALID;
  protected readonly invalid = CONTROL_INVALID;
  protected readonly local = signal('');
  protected readonly utc = computed(() => {
    const value = this.current();
    return value ? formatUtc(value) : '';
  });

  override writeValue(value: string | null): void {
    super.writeValue(value);
    this.local.set(utcToLocalInput(value));
  }

  validate(): ValidationErrors | null {
    return this.incomplete ? { incomplete: true } : null;
  }

  registerOnValidatorChange(onValidatorChange: () => void): void {
    this.onValidatorChange = onValidatorChange;
  }

  protected onInput(): void {
    const { validity, value } = this.input().nativeElement;
    this.incomplete = validity.badInput;
    if (!this.incomplete) this.local.set(value);
    this.change(localInputToUtc(value));
  }

  protected onBlur(): void {
    const incomplete = this.input().nativeElement.validity.badInput;
    if (incomplete !== this.incomplete) {
      this.incomplete = incomplete;
      this.onValidatorChange();
    }
    this.touch();
  }
}
