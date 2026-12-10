import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { translocoTesting } from '@testing/i18n';
import { DueDate } from './due-date';

@Component({
  imports: [DueDate],
  template: '<app-due-date [date]="date()" [overdue]="overdue()" [muted]="muted()" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly date = signal<string | null>(new Date(2026, 9, 20, 12).toISOString());
  readonly overdue = signal(false);
  readonly muted = signal(false);
}

function setup() {
  TestBed.configureTestingModule({ imports: [translocoTesting()] });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const element = fixture.nativeElement.querySelector('app-due-date') as HTMLElement;
  return { fixture, element, host: fixture.componentInstance };
}

describe('DueDate', () => {
  it('mostra a data completa com o calendário', () => {
    const { element } = setup();

    expect(element.textContent?.trim()).toBe('20 out 2026');
    expect(element.className).toContain('text-ink-2');
  });

  it('atrasada mostra dia e mês e o aviso em laranja', () => {
    const { fixture, element, host } = setup();

    host.overdue.set(true);
    fixture.detectChanges();

    expect(element.textContent?.trim()).toBe('20 out · atrasada');
    expect(element.className).toContain('text-warning');
  });

  it('sem prazo mostra o texto em cinza', () => {
    const { fixture, element, host } = setup();

    host.date.set(null);
    fixture.detectChanges();

    expect(element.textContent?.trim()).toBe('Sem prazo');
    expect(element.className).toContain('text-ink-3');
  });

  it('finalizada usa o cinza claro', () => {
    const { fixture, element, host } = setup();

    host.muted.set(true);
    fixture.detectChanges();

    expect(element.className).toContain('text-ink-3');
  });
});
