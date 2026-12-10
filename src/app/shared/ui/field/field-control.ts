import { Directive, input, signal } from '@angular/core';
import { ControlValueAccessor } from '@angular/forms';

let nextId = 0;

@Directive()
export abstract class FieldControl<T> implements ControlValueAccessor {
  /** Rótulo do campo, já traduzido. */
  readonly label = input.required<string>();
  /** Mostra o asterisco e marca o campo como obrigatório. @default false */
  readonly required = input(false);
  /** Mensagem de erro já traduzida; vazia quando o valor é válido. @default '' */
  readonly error = input('');

  protected abstract readonly empty: T;
  protected readonly id = `field-${nextId++}`;
  protected readonly current = signal<T | undefined>(undefined);
  protected readonly disabled = signal(false);

  private onChange: (value: T) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: T | null): void {
    this.current.set(value ?? this.empty);
  }

  registerOnChange(onChange: (value: T) => void): void {
    this.onChange = onChange;
  }

  registerOnTouched(onTouched: () => void): void {
    this.onTouched = onTouched;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }

  protected change(value: T): void {
    this.current.set(value);
    this.onChange(value);
  }

  protected touch(): void {
    this.onTouched();
  }
}
