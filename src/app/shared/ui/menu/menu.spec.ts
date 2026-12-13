import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Menu, MenuItem, MenuSeparator } from './menu';

@Component({
  imports: [Menu, MenuItem, MenuSeparator],
  template: `
    <app-menu label="Mais ações">
      <button appMenuItem (click)="chosen = 'complete'">Concluir</button>
      <button appMenuItem (click)="chosen = 'edit'">Editar</button>
      <app-menu-separator />
      <button appMenuItem tone="danger" (click)="chosen = 'delete'">Excluir</button>
    </app-menu>
    <button type="button" id="outside">Fora</button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  chosen = '';
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  document.body.appendChild(fixture.nativeElement);
  fixture.detectChanges();
  const element = fixture.nativeElement as HTMLElement;
  const trigger = element.querySelector('button[aria-haspopup="menu"]') as HTMLButtonElement;
  const items = () => Array.from(element.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'));
  const press = (key: string, target: Element = document.activeElement as Element) => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    fixture.detectChanges();
  };
  return { fixture, element, trigger, items, press };
}

describe('Menu', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('fechado, só mostra o botão com nome e aria-expanded', () => {
    const { trigger, items } = setup();

    expect(trigger.getAttribute('aria-label')).toBe('Mais ações');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(items()).toHaveLength(0);
  });

  it('abre pelo clique com foco na primeira opção', () => {
    const { fixture, trigger, items, element } = setup();

    trigger.click();
    fixture.detectChanges();

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(element.querySelector('[role="menu"]')?.id).toBe(trigger.getAttribute('aria-controls'));
    expect(items()).toHaveLength(3);
    expect(document.activeElement).toBe(items()[0]);
    expect(element.querySelector('[role="separator"]')).not.toBeNull();
  });

  it('seta para cima no botão abre na última opção', () => {
    const { trigger, items, press } = setup();

    trigger.focus();
    press('ArrowUp', trigger);

    expect(document.activeElement).toBe(items()[2]);
  });

  it('navega com setas, Home e End, dando a volta nas pontas', () => {
    const { fixture, trigger, items, press } = setup();
    trigger.click();
    fixture.detectChanges();

    press('ArrowDown');
    expect(document.activeElement).toBe(items()[1]);
    press('End');
    expect(document.activeElement).toBe(items()[2]);
    press('ArrowDown');
    expect(document.activeElement).toBe(items()[0]);
    press('ArrowUp');
    expect(document.activeElement).toBe(items()[2]);
    press('Home');
    expect(document.activeElement).toBe(items()[0]);
  });

  it('Esc fecha e devolve o foco ao botão', () => {
    const { fixture, trigger, items, press } = setup();
    trigger.click();
    fixture.detectChanges();

    press('Escape');

    expect(items()).toHaveLength(0);
    expect(document.activeElement).toBe(trigger);
  });

  it('escolher uma opção roda a ação, fecha e devolve o foco', () => {
    const { fixture, trigger, items } = setup();
    trigger.click();
    fixture.detectChanges();

    items()[1].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.chosen).toBe('edit');
    expect(items()).toHaveLength(0);
    expect(document.activeElement).toBe(trigger);
  });

  it('clique fora fecha sem roubar o foco', () => {
    const { fixture, trigger, items, element } = setup();
    trigger.click();
    fixture.detectChanges();

    (element.querySelector('#outside') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(items()).toHaveLength(0);
  });

  it('opção destrutiva usa o vermelho', () => {
    const { fixture, trigger, items } = setup();
    trigger.click();
    fixture.detectChanges();

    expect(items()[2].className).toContain('text-danger');
    expect(items()[0].className).toContain('text-ink');
  });

  it('abre para cima quando não cabe abaixo do botão e acompanha a rolagem', () => {
    const { fixture, trigger, element } = setup();
    const button = vi.spyOn(trigger, 'getBoundingClientRect');
    const original = HTMLElement.prototype.getBoundingClientRect;
    const panels = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        return this.getAttribute('role') === 'menu'
          ? new DOMRect(0, 0, 220, 150)
          : original.call(this);
      });
    button.mockReturnValue(new DOMRect(400, window.innerHeight - 40, 32, 32));

    trigger.click();
    fixture.detectChanges();
    const panel = element.querySelector('[role="menu"]') as HTMLElement;
    expect(panel.style.top).toBe(`${window.innerHeight - 40 - 8 - 150}px`);
    expect(panel.style.left).toBe('212px');

    button.mockReturnValue(new DOMRect(400, 100, 32, 32));
    window.dispatchEvent(new Event('scroll'));
    expect(panel.style.top).toBe('140px');
    panels.mockRestore();
  });
});
