import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { translocoTesting } from '@testing/i18n';
import { Pagination, pageSlots } from './pagination';

describe('pageSlots', () => {
  it.each([
    [1, 1, [1]],
    [2, 4, [1, 2, 3, 4]],
    [1, 10, [1, 2, 3, 4, 5, 'gap', 10]],
    [5, 10, [1, 'gap', 4, 5, 6, 'gap', 10]],
    [10, 10, [1, 'gap', 6, 7, 8, 9, 10]],
  ])('página %i de %i', (page, total, expected) => {
    expect(pageSlots(page, total)).toEqual(expected);
  });
});

@Component({
  imports: [Pagination],
  template: '<app-pagination [(page)]="page" [totalPages]="total()" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly page = signal(1);
  readonly total = signal(4);
}

function setup() {
  TestBed.configureTestingModule({ imports: [translocoTesting()] });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const element = fixture.nativeElement as HTMLElement;
  const button = (label: string) =>
    element.querySelector(`button[aria-label="${label}"]`) as HTMLButtonElement;
  return { fixture, element, button, host: fixture.componentInstance };
}

describe('Pagination', () => {
  it('marca a página atual e desabilita a anterior na primeira', () => {
    const { button } = setup();

    expect(button('Página 1').getAttribute('aria-current')).toBe('page');
    expect(button('Página anterior').disabled).toBe(true);
    expect(button('Próxima página').disabled).toBe(false);
  });

  it('muda de página pelos números e pelas setas', () => {
    const { fixture, button, host } = setup();

    button('Página 3').click();
    fixture.detectChanges();
    expect(host.page()).toBe(3);

    button('Próxima página').click();
    fixture.detectChanges();
    expect(host.page()).toBe(4);
    expect(button('Próxima página').disabled).toBe(true);
  });

  it('some com uma página só', () => {
    const { fixture, element, host } = setup();

    host.total.set(1);
    fixture.detectChanges();

    expect(element.querySelector('nav')).toBeNull();
  });
});
