import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { NavSheetState } from '@layout/sidebar/nav-sheet/nav-sheet-state';
import { translocoTesting } from '@testing/i18n';
import { provideViewport } from '@testing/viewport';
import { MobileAppBar } from './mobile-app-bar';

@Component({
  imports: [MobileAppBar],
  template: `
    <app-mobile-app-bar title="Tarefas" [leading]="leading()" (leave)="leaves = leaves + 1">
      <button type="button" id="extra">Buscar</button>
    </app-mobile-app-bar>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly leading = signal<'menu' | 'back' | 'close'>('menu');
  leaves = 0;
}

function setup(size: 'phone' | 'tablet' = 'phone') {
  TestBed.configureTestingModule({
    imports: [translocoTesting()],
    providers: [provideViewport(size)],
  });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const element = fixture.nativeElement as HTMLElement;
  const leadingButton = () => element.querySelector('button') as HTMLButtonElement;
  return { fixture, element, leadingButton, host: fixture.componentInstance };
}

describe('MobileAppBar', () => {
  it('mostra o nome da tela e as ações projetadas', () => {
    const { element } = setup();

    expect(element.textContent).toContain('Tarefas');
    expect(element.querySelector('#extra')).not.toBeNull();
  });

  it('o botão de menu abre o painel de navegação', () => {
    const { leadingButton } = setup();
    const sheet = TestBed.inject(NavSheetState);

    expect(leadingButton().getAttribute('aria-label')).toBe('Abrir menu');
    expect(leadingButton().getAttribute('aria-haspopup')).toBe('dialog');
    leadingButton().click();

    expect(sheet.open()).toBe(true);
  });

  it.each([
    ['back', 'Voltar'],
    ['close', 'Fechar'],
  ] as const)('com %s emite leave em vez de abrir o painel', (leading, label) => {
    const { fixture, host, leadingButton } = setup();
    host.leading.set(leading);
    fixture.detectChanges();

    expect(leadingButton().getAttribute('aria-label')).toBe(label);
    leadingButton().click();

    expect(host.leaves).toBe(1);
    expect(TestBed.inject(NavSheetState).open()).toBe(false);
  });

  it('não existe no DOM fora do celular', () => {
    const { element } = setup('tablet');

    expect(element.querySelector('button')).toBeNull();
  });
});
