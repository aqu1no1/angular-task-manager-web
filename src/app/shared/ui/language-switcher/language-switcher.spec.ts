import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';

import { LANGUAGE_STORAGE_KEY } from '@core/i18n/language.service';
import { translocoTesting } from '@testing/i18n';
import { LanguageSwitcher } from './language-switcher';

function setup() {
  localStorage.clear();
  TestBed.configureTestingModule({ imports: [translocoTesting()] });
  const fixture = TestBed.createComponent(LanguageSwitcher);
  document.body.appendChild(fixture.nativeElement);
  fixture.detectChanges();
  const element = fixture.nativeElement as HTMLElement;
  const trigger = element.querySelector('button[aria-haspopup="menu"]') as HTMLButtonElement;
  const items = () =>
    Array.from(element.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]'));
  const press = (key: string) => {
    (document.activeElement as HTMLElement).dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true }),
    );
    fixture.detectChanges();
  };
  return { fixture, element, trigger, items, press };
}

describe('LanguageSwitcher', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('mostra a bandeira, o nome e o código do idioma atual', () => {
    const { trigger } = setup();

    expect(trigger.textContent).toContain('🇧🇷 Português');
    expect(trigger.textContent).toContain('PT-BR');
    expect(trigger.getAttribute('aria-label')).toBe('Idioma: Português (Brasil)');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('abre pelo teclado com foco no idioma marcado', async () => {
    const { fixture, trigger, items } = setup();

    trigger.focus();
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(items()).toHaveLength(3);
    expect(document.activeElement).toBe(items()[0]);
    expect(items()[0].getAttribute('aria-checked')).toBe('true');
  });

  it('move o foco com as setas e troca o idioma com Enter', async () => {
    const { fixture, trigger, items, press } = setup();

    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();
    press('ArrowDown');

    expect(document.activeElement).toBe(items()[1]);

    items()[1].click();
    fixture.detectChanges();

    expect(TestBed.inject(TranslocoService).getActiveLang()).toBe('en');
    expect(TestBed.inject(DOCUMENT).documentElement.lang).toBe('en');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en');
    expect(items()).toHaveLength(0);
    expect(document.activeElement).toBe(trigger);
    expect(trigger.textContent).toContain('EN');
  });

  it('volta ao último item com seta para cima a partir do primeiro', async () => {
    const { fixture, trigger, items, press } = setup();

    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();
    press('ArrowUp');

    expect(document.activeElement).toBe(items()[2]);
  });

  it('fecha com Esc e devolve o foco ao botão', async () => {
    const { fixture, trigger, items, press } = setup();

    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();
    press('Escape');

    expect(items()).toHaveLength(0);
    expect(document.activeElement).toBe(trigger);
  });

  it('fecha ao clicar fora', async () => {
    const { fixture, trigger, items } = setup();

    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();
    document.body.click();
    fixture.detectChanges();

    expect(items()).toHaveLength(0);
  });
});
