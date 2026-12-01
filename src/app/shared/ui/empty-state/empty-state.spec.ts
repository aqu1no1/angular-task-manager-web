import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { EmptyState } from './empty-state';

@Component({
  imports: [EmptyState],
  template: `
    <app-empty-state title="Nenhuma tarefa ainda" description="Crie a primeira para começar.">
      <button emptyStateAction type="button">Nova tarefa</button>
    </app-empty-state>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class WithAction {}

@Component({
  imports: [EmptyState],
  template: '<app-empty-state title="Tarefa não encontrada" icon="alert" tone="danger" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class WithoutAction {}

function render<T>(component: new () => T) {
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('EmptyState', () => {
  it('mostra título, texto e a ação projetada', () => {
    const element = render(WithAction);

    expect(element.querySelector('h2')?.textContent).toBe('Nenhuma tarefa ainda');
    expect(element.querySelector('p')?.textContent).toBe('Crie a primeira para começar.');
    expect(element.querySelector('button')?.textContent).toBe('Nova tarefa');
  });

  it('não renderiza texto nem ação quando não são informados', () => {
    const element = render(WithoutAction);

    expect(element.querySelector('p')).toBeNull();
    expect(element.querySelector('button')).toBeNull();
  });

  it('pinta o ícone de vermelho no tom danger', () => {
    const element = render(WithoutAction);

    expect(element.querySelector('span')?.className).toContain('text-danger');
  });
});
