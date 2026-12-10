import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Tabs } from './tabs';

@Component({
  imports: [Tabs],
  template: `
    <app-tabs
      label="Filtrar por status"
      controls="results"
      [tabs]="[
        { value: 'all', label: 'Todas', count: 32 },
        { value: 'Pending', label: 'Pendentes', count: 12 },
        { value: 'Completed', label: 'Concluídas' },
      ]"
      [(selected)]="selected"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly selected = signal('all');
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  document.body.appendChild(fixture.nativeElement);
  fixture.detectChanges();
  const element = fixture.nativeElement as HTMLElement;
  const tabs = () => Array.from(element.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const press = (key: string) => {
    (document.activeElement as HTMLElement).dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
  };
  return { fixture, element, tabs, press, host: fixture.componentInstance };
}

describe('Tabs', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('marca a aba selecionada e só ela entra no Tab', () => {
    const { element, tabs } = setup();

    expect(element.querySelector('[role="tablist"]')?.getAttribute('aria-label')).toBe(
      'Filtrar por status',
    );
    expect(tabs().map((tab) => tab.getAttribute('aria-selected'))).toEqual([
      'true',
      'false',
      'false',
    ]);
    expect(tabs().map((tab) => tab.tabIndex)).toEqual([0, -1, -1]);
    expect(tabs()[0].getAttribute('aria-controls')).toBe('results');
  });

  it('mostra o contador só quando informado', () => {
    const { tabs } = setup();

    expect(tabs()[1].textContent).toContain('12');
    expect(tabs()[2].textContent?.trim()).toBe('Concluídas');
  });

  it('seleciona pelo clique', () => {
    const { fixture, tabs, host } = setup();

    tabs()[1].click();
    fixture.detectChanges();

    expect(host.selected()).toBe('Pending');
    expect(tabs()[1].getAttribute('aria-selected')).toBe('true');
  });

  it('setas, Home e End movem o foco e selecionam', () => {
    const { tabs, press, host } = setup();
    tabs()[0].focus();

    press('ArrowRight');
    expect(host.selected()).toBe('Pending');
    expect(document.activeElement).toBe(tabs()[1]);

    press('End');
    expect(host.selected()).toBe('Completed');

    press('ArrowRight');
    expect(host.selected()).toBe('all');

    press('ArrowLeft');
    expect(host.selected()).toBe('Completed');

    press('Home');
    expect(host.selected()).toBe('all');
  });
});
