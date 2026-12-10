import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { ApiError } from '@core/http/api-error';
import { translocoTesting } from '@testing/i18n';
import { Alert } from './alert';

@Component({
  imports: [Alert],
  template: '<app-alert [problem]="problem()" title="Não foi possível salvar." />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly problem = signal(
    new ApiError(409, 'Completed tasks cannot be edited.', {}, '00-4bf92f35', 'TASK_NOT_EDITABLE'),
  );
}

function setup() {
  TestBed.configureTestingModule({ imports: [translocoTesting()] });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  return { fixture, element: fixture.nativeElement.querySelector('app-alert') as HTMLElement };
}

describe('Alert', () => {
  it('traduz pelo code e mostra status, código e traceId', () => {
    const { element } = setup();

    expect(element.getAttribute('role')).toBe('alert');
    expect(element.textContent).toContain('Não foi possível salvar.');
    expect(element.textContent).toContain(
      'A tarefa foi concluída ou cancelada e não pode mais ser editada.',
    );
    expect(element.textContent).not.toContain('Completed tasks cannot be edited.');
    expect(element.querySelector('[data-testid="alert-technical"]')?.textContent).toBe(
      '409 · TASK_NOT_EDITABLE · traceId 00-4bf92f35',
    );
  });

  it('sem code usa a mensagem do status', () => {
    const { fixture, element } = setup();

    fixture.componentInstance.problem.set(new ApiError(404, 'Not Found'));
    fixture.detectChanges();

    expect(element.textContent).toContain('Essa tarefa não existe mais.');
    expect(element.querySelector('[data-testid="alert-technical"]')?.textContent).toBe('404');
  });

  it('erro de rede não mostra a linha técnica', () => {
    const { fixture, element } = setup();

    fixture.componentInstance.problem.set(new ApiError(0, null));
    fixture.detectChanges();

    expect(element.textContent).toContain('Sem conexão com a API.');
    expect(element.querySelector('[data-testid="alert-technical"]')).toBeNull();
  });
});
