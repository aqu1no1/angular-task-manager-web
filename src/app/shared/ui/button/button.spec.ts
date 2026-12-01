import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Button, ButtonSize, ButtonVariant } from './button';

@Component({
  imports: [Button],
  template: `
    <button
      appButton
      type="button"
      [variant]="variant()"
      [size]="size()"
      [loading]="loading()"
      [disabled]="disabled()"
      (click)="clicks = clicks + 1"
    >
      Salvar
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly variant = signal<ButtonVariant>('primary');
  readonly size = signal<ButtonSize>('md');
  readonly loading = signal(false);
  readonly disabled = signal(false);
  clicks = 0;
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
  return { fixture, host: fixture.componentInstance, button };
}

describe('Button', () => {
  it('usa o primário em tamanho md por padrão', () => {
    const { button } = setup();

    expect(button.className).toContain('bg-accent');
    expect(button.className).toContain('h-10');
    expect(button.disabled).toBe(false);
  });

  it.each([
    ['secondary', 'border-line-strong'],
    ['ghost', 'text-ink-2'],
    ['danger', 'border-danger-line'],
    ['danger-solid', 'bg-danger'],
  ] as const)('aplica a variante %s', (variant, expected) => {
    const { fixture, host, button } = setup();

    host.variant.set(variant);
    fixture.detectChanges();

    expect(button.className).toContain(expected);
  });

  it.each([
    ['sm', 'h-8'],
    ['icon', 'size-8'],
  ] as const)('aplica o tamanho %s', (size, expected) => {
    const { fixture, host, button } = setup();

    host.size.set(size);
    fixture.detectChanges();

    expect(button.className).toContain(expected);
  });

  it('em loading mostra o spinner, marca aria-busy e não aceita clique', () => {
    const { fixture, host, button } = setup();

    host.loading.set(true);
    fixture.detectChanges();
    button.click();

    expect(button.querySelector('[data-testid="button-spinner"]')).not.toBeNull();
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.disabled).toBe(true);
    expect(host.clicks).toBe(0);
  });

  it('desabilitado usa o cinza do design e não aceita clique', () => {
    const { fixture, host, button } = setup();

    host.disabled.set(true);
    fixture.detectChanges();
    button.click();

    expect(button.className).toContain('bg-disabled');
    expect(button.className).not.toContain('bg-accent');
    expect(host.clicks).toBe(0);
  });

  it('volta a aceitar clique quando o loading termina', () => {
    const { fixture, host, button } = setup();

    host.loading.set(true);
    fixture.detectChanges();
    host.loading.set(false);
    fixture.detectChanges();
    button.click();

    expect(button.hasAttribute('aria-busy')).toBe(false);
    expect(host.clicks).toBe(1);
  });
});
