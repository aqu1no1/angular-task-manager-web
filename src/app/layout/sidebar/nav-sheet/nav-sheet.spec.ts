import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { translocoTesting } from '@testing/i18n';
import { NavSheet } from './nav-sheet';
import { NavSheetState } from './nav-sheet-state';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class Blank {}

@Component({
  imports: [NavSheet],
  template: '<app-nav-sheet [tasksCount]="32" [archivedCount]="6" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {}

function setup() {
  TestBed.configureTestingModule({
    imports: [translocoTesting()],
    providers: [provideRouter([{ path: '**', component: Blank }])],
  });
  const fixture = TestBed.createComponent(Host);
  document.body.appendChild(fixture.nativeElement);
  fixture.detectChanges();
  const element = fixture.nativeElement as HTMLElement;
  const state = TestBed.inject(NavSheetState);
  const open = () => {
    state.open.set(true);
    fixture.detectChanges();
  };
  const dialog = () => element.querySelector<HTMLElement>('[role="dialog"]');
  return { fixture, element, state, open, dialog };
}

describe('NavSheet', () => {
  it('só aparece quando aberto, como diálogo modal com os contadores', () => {
    const { open, dialog } = setup();

    expect(dialog()).toBeNull();
    open();

    expect(dialog()?.getAttribute('aria-modal')).toBe('true');
    expect(dialog()?.getAttribute('aria-label')).toBe('Menu');
    expect(dialog()?.textContent).toContain('32');
    expect(dialog()?.textContent).toContain('Nova tarefa');
  });

  it('fecha no X, com Esc e ao tocar no fundo, mas não ao tocar no painel', () => {
    const { fixture, element, state, open, dialog } = setup();

    open();
    dialog()?.click();
    fixture.detectChanges();
    expect(state.open()).toBe(true);

    (element.querySelector('[aria-label="Fechar"]') as HTMLButtonElement).click();
    expect(state.open()).toBe(false);

    open();
    dialog()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(state.open()).toBe(false);

    open();
    (element.querySelector('[data-testid="nav-sheet-backdrop"]') as HTMLElement).click();
    expect(state.open()).toBe(false);
  });

  it('fecha ao navegar', async () => {
    const { state, open } = setup();

    open();
    await TestBed.inject(Router).navigateByUrl('/tasks');

    expect(state.open()).toBe(false);
  });
});
