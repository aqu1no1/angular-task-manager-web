import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { translocoTesting } from '@testing/i18n';
import { provideViewport } from '@testing/viewport';
import { AppShell } from './app-shell';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class Blank {}

function setup(size: 'phone' | 'tablet' | 'desktop') {
  TestBed.configureTestingModule({
    imports: [translocoTesting()],
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      provideRouter([{ path: '**', component: Blank }]),
      provideViewport(size),
    ],
  });
  const fixture = TestBed.createComponent(AppShell);
  fixture.detectChanges();
  const element = fixture.nativeElement as HTMLElement;
  const present = (selector: string) => element.querySelector(selector) !== null;
  return { element, present };
}

describe('AppShell', () => {
  it.each([
    ['desktop', 'app-nav-drawer'],
    ['tablet', 'app-nav-rail'],
    ['phone', 'app-nav-sheet'],
  ] as const)('no %s usa só o %s', (size, expected) => {
    const { present } = setup(size);

    const navs = ['app-nav-drawer', 'app-nav-rail', 'app-nav-sheet'];
    expect(navs.filter(present)).toEqual([expected]);
  });

  it('mantém a página e a região de toasts em qualquer tamanho', () => {
    const { present } = setup('phone');

    expect(present('router-outlet')).toBe(true);
    expect(present('app-toast-region')).toBe(true);
  });
});
