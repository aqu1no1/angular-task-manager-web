import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { ConfirmDialog } from './confirm-dialog';

@Component({
  imports: [ConfirmDialog],
  template: `
    <app-confirm-dialog
      [open]="open()"
      title="Cancelar tarefa?"
      message="“Configurar Docker” vai para Cancelada."
      confirmLabel="Cancelar tarefa"
      cancelLabel="Voltar"
      [loading]="loading()"
      (confirmed)="confirmed = confirmed + 1"
      (cancelled)="cancelled = cancelled + 1"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly open = signal(true);
  readonly loading = signal(false);
  confirmed = 0;
  cancelled = 0;
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  document.body.appendChild(fixture.nativeElement);
  fixture.detectChanges();
  const element = fixture.nativeElement as HTMLElement;
  const buttons = () => Array.from(element.querySelectorAll<HTMLButtonElement>('button'));
  return { fixture, element, buttons, host: fixture.componentInstance };
}

describe('ConfirmDialog', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('abre como alertdialog com título e texto ligados', () => {
    const { element } = setup();
    const dialog = element.querySelector('[role="alertdialog"]') as HTMLElement;

    const title = element.querySelector(`#${dialog.getAttribute('aria-labelledby')}`);
    const text = element.querySelector(`#${dialog.getAttribute('aria-describedby')}`);
    expect(title?.textContent).toBe('Cancelar tarefa?');
    expect(text?.textContent).toContain('vai para Cancelada');
  });

  it('continua centralizado no celular', () => {
    const { element } = setup();

    expect(element.querySelector('[role="alertdialog"]')?.className).not.toContain('max-sm:h-full');
  });

  it('põe Voltar à esquerda com foco e o destrutivo à direita', () => {
    const { buttons } = setup();

    expect(buttons().map((button) => button.textContent?.trim())).toEqual([
      'Voltar',
      'Cancelar tarefa',
    ]);
    expect(document.activeElement).toBe(buttons()[0]);
    expect(buttons()[1].className).toContain('bg-danger');
  });

  it('confirma pelo botão destrutivo', () => {
    const { buttons, host } = setup();

    buttons()[1].click();

    expect(host.confirmed).toBe(1);
    expect(host.cancelled).toBe(0);
  });

  it('Voltar, Esc e clique no fundo equivalem a cancelar', () => {
    const { fixture, element, buttons, host } = setup();

    buttons()[0].click();
    element
      .querySelector('[role="alertdialog"]')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    (element.querySelector('[data-testid="modal-backdrop"]') as HTMLElement).click();
    fixture.detectChanges();

    expect(host.cancelled).toBe(3);
    expect(host.confirmed).toBe(0);
  });

  it('em loading não cancela nem confirma de novo', () => {
    const { fixture, buttons, host } = setup();

    host.loading.set(true);
    fixture.detectChanges();
    buttons()[0].click();
    buttons()[1].click();

    expect(host.cancelled).toBe(0);
    expect(host.confirmed).toBe(0);
  });
});
