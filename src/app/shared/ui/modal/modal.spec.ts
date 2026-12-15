import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Modal } from './modal';

@Component({
  imports: [Modal],
  template: `
    <button type="button" id="opener" (click)="open.set(true)">Editar</button>
    <app-modal
      [open]="open()"
      labelledBy="modal-title"
      (closed)="closes = closes + 1; open.set(false)"
    >
      <h2 id="modal-title">Editar tarefa</h2>
      <input id="first" />
      <button type="button" id="last">Salvar</button>
    </app-modal>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly open = signal(false);
  closes = 0;
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  document.body.appendChild(fixture.nativeElement);
  fixture.detectChanges();
  const element = fixture.nativeElement as HTMLElement;
  const opener = element.querySelector('#opener') as HTMLButtonElement;
  const open = () => {
    opener.focus();
    opener.click();
    fixture.detectChanges();
  };
  const dialog = () => element.querySelector('[role="dialog"]') as HTMLElement | null;
  const key = (target: Element, name: string, shiftKey = false) => {
    const event = new KeyboardEvent('keydown', {
      key: name,
      shiftKey,
      bubbles: true,
      cancelable: true,
    });
    target.dispatchEvent(event);
    fixture.detectChanges();
    return event;
  };
  return { fixture, element, opener, open, dialog, key };
}

describe('Modal', () => {
  it('ocupa a tela inteira no celular quando é um dialog', () => {
    const { open, dialog, element } = setup();

    open();

    expect(dialog()?.className).toContain('max-sm:h-full');
    expect(element.querySelector('[data-testid="modal-backdrop"]')?.className).toContain(
      'max-sm:p-0',
    );
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('só existe aberto, com aria-modal e o título ligado', () => {
    const { open, dialog } = setup();

    expect(dialog()).toBeNull();

    open();

    expect(dialog()?.getAttribute('aria-modal')).toBe('true');
    expect(dialog()?.getAttribute('aria-labelledby')).toBe('modal-title');
  });

  it('leva o foco para o primeiro campo ao abrir', () => {
    const { open, element } = setup();

    open();

    expect(document.activeElement).toBe(element.querySelector('#first'));
  });

  it('prende o Tab dentro da janela nos dois sentidos', () => {
    const { open, element, key } = setup();
    open();
    const first = element.querySelector('#first') as HTMLElement;
    const last = element.querySelector('#last') as HTMLElement;

    last.focus();
    const forward = key(last, 'Tab');
    expect(forward.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(first);

    const backward = key(first, 'Tab', true);
    expect(backward.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(last);
  });

  it('Esc pede para fechar e o foco volta para quem abriu', () => {
    const { fixture, open, dialog, opener, key } = setup();
    open();

    key(document.activeElement as Element, 'Escape');

    expect(fixture.componentInstance.closes).toBe(1);
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('clique no fundo fecha, clique dentro não', () => {
    const { fixture, element, open, dialog } = setup();
    open();

    dialog()?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.closes).toBe(0);

    (element.querySelector('[data-testid="modal-backdrop"]') as HTMLElement).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.closes).toBe(1);
  });
});
