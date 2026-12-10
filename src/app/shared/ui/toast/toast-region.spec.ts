import { TestBed } from '@angular/core/testing';

import { ToastService } from '@core/notifications/toast.service';
import { translocoTesting } from '@testing/i18n';
import { ToastRegion } from './toast-region';

function setup() {
  TestBed.configureTestingModule({ imports: [translocoTesting()] });
  const fixture = TestBed.createComponent(ToastRegion);
  const service = TestBed.inject(ToastService);
  const element = fixture.nativeElement as HTMLElement;
  return { fixture, service, element };
}

describe('ToastRegion', () => {
  it('mostra o toast de sucesso como status, com a ação', () => {
    const { fixture, service, element } = setup();
    const open = vi.fn<() => void>();

    service.success('Tarefa criada como Pendente', { label: 'Abrir', run: open });
    fixture.detectChanges();

    const toast = element.querySelector('app-toast') as HTMLElement;
    expect(toast.getAttribute('role')).toBe('status');
    expect(toast.textContent).toContain('Tarefa criada como Pendente');

    (toast.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(open).toHaveBeenCalledTimes(1);
    expect(element.querySelector('app-toast')).toBeNull();
  });

  it('mostra o toast de erro como alert e fecha pelo botão', () => {
    const { fixture, service, element } = setup();

    service.error('Transição não permitida', 'Uma tarefa cancelada não pode ser concluída.');
    fixture.detectChanges();

    const toast = element.querySelector('app-toast') as HTMLElement;
    expect(toast.getAttribute('role')).toBe('alert');
    expect(toast.textContent).toContain('Uma tarefa cancelada não pode ser concluída.');

    const close = toast.querySelector('button[aria-label="Fechar"]') as HTMLButtonElement;
    close.click();
    fixture.detectChanges();

    expect(element.querySelector('app-toast')).toBeNull();
  });

  it('a região tem nome acessível', () => {
    const { fixture, element } = setup();

    fixture.detectChanges();

    expect(element.getAttribute('role')).toBe('region');
    expect(element.getAttribute('aria-label')).toBe('Notificações');
  });
});
