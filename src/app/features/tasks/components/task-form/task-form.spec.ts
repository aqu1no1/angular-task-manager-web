import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApiError } from '@core/http/api-error';
import { localInputToUtc } from '@core/time/utc-date-time';
import { CreateTaskRequest } from '@features/tasks/models/task-requests';
import { translocoTesting } from '@testing/i18n';
import { taskFixture } from '@testing/tasks';
import { TaskForm } from './task-form';

function errorOf(control: HTMLElement): string | undefined {
  return document
    .getElementById(control.getAttribute('aria-describedby') ?? '')
    ?.textContent?.trim();
}

async function setup(inputs: Record<string, unknown> = {}) {
  TestBed.configureTestingModule({ imports: [translocoTesting()] });
  const fixture: ComponentFixture<TaskForm> = TestBed.createComponent(TaskForm);
  fixture.componentRef.setInput('submitLabel', 'Criar tarefa');
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  const requests: CreateTaskRequest[] = [];
  fixture.componentInstance.submitted.subscribe((request) => requests.push(request));
  document.body.appendChild(fixture.nativeElement);
  fixture.detectChanges();
  await fixture.whenStable();

  const element = fixture.nativeElement as HTMLElement;
  const query = <T extends HTMLElement>(selector: string) =>
    element.querySelector<T>(selector) as T;
  const title = () => query<HTMLInputElement>('app-text-field input');
  const description = () => query<HTMLTextAreaElement>('textarea');
  const dueDate = () => query<HTMLInputElement>('input[type="datetime-local"]');
  const type = (control: HTMLInputElement | HTMLTextAreaElement, value: string) => {
    control.value = value;
    control.dispatchEvent(new Event('input'));
    control.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
  };
  const submit = async () => {
    query<HTMLButtonElement>('button[type="submit"]').click();
    fixture.detectChanges();
    await fixture.whenStable();
  };
  return { fixture, element, query, title, description, dueDate, type, submit, requests };
}

describe('TaskForm', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('não mostra erro antes de o usuário mexer', async () => {
    const { element } = await setup();

    expect(element.querySelector('[aria-invalid="true"]')).toBeNull();
  });

  it('sem título não envia e leva o foco ao campo', async () => {
    const { submit, title, requests } = await setup();

    await submit();

    expect(requests).toEqual([]);
    expect(errorOf(title())).toBe('O título não pode ficar em branco.');
    expect(document.activeElement).toBe(title());
  });

  it.each(['EF', '  EF  ', 'a'.repeat(101)])('recusa o título %j pelo tamanho', async (value) => {
    const { type, title, submit, requests } = await setup();

    type(title(), value);
    await submit();

    expect(errorOf(title())).toBe('O título precisa ter entre 3 e 100 caracteres.');
    expect(requests).toEqual([]);
  });

  it('recusa a descrição com mais de 2.000 caracteres e mostra o contador', async () => {
    const { type, description, element } = await setup();

    type(description(), 'a'.repeat(2001));

    expect(errorOf(description())).toBe('A descrição pode ter até 2.000 caracteres.');
    expect(element.querySelector('app-textarea [data-testid="field-counter"]')?.textContent).toBe(
      '2001/2000',
    );
  });

  it('envia os dados limpos, com o prazo em UTC', async () => {
    const { type, title, description, dueDate, submit, element, fixture, requests } = await setup();

    type(title(), '  Estudar Signals  ');
    type(description(), '   ');
    type(dueDate(), '2026-11-02T18:00');
    element.querySelector<HTMLInputElement>('input[value="High"]')?.click();
    fixture.detectChanges();
    const utc = localInputToUtc('2026-11-02T18:00');
    expect(element.querySelector('[data-testid="utc"]')?.textContent).toContain(utc);
    await submit();

    expect(requests).toEqual([
      { title: 'Estudar Signals', description: null, priority: 'High', dueDate: utc },
    ]);
  });

  it('não envia um prazo pela metade', async () => {
    const { type, title, dueDate, submit, requests } = await setup();
    type(title(), 'Estudar Signals');
    Object.defineProperty(dueDate(), 'validity', { value: { badInput: true } });

    dueDate().dispatchEvent(new Event('blur'));
    await submit();

    expect(requests).toEqual([]);
    expect(errorOf(dueDate())).toBe('Preencha a data e a hora, ou limpe o campo.');
  });

  it('salvando, o botão fica em carregamento e não envia de novo', async () => {
    const { type, title, fixture, query, requests } = await setup();
    type(title(), 'Estudar Signals');
    fixture.componentRef.setInput('saving', true);
    fixture.detectChanges();

    query<HTMLFormElement>('form').dispatchEvent(new Event('submit'));

    expect(query('button[type="submit"]').getAttribute('aria-busy')).toBe('true');
    expect(requests).toEqual([]);
  });

  it('400 marca o campo recusado sem perder o que foi digitado', async () => {
    const { type, title, fixture, submit, requests } = await setup();
    type(title(), 'Estudar Signals');

    fixture.componentRef.setInput('problem', new ApiError(400, null, { title: ['Too short'] }));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(title().value).toBe('Estudar Signals');
    expect(errorOf(title())).toBe('O título precisa ter entre 3 e 100 caracteres.');
    expect(document.activeElement).toBe(title());

    type(title(), 'Estudar Angular Signals');
    await submit();
    expect(requests).toHaveLength(1);
  });

  it('na edição começa com os dados da tarefa e sabe se algo mudou', async () => {
    const task = taskFixture('a', { dueDate: '2026-11-02T21:00:00.5Z', priority: 'Low' });
    const { type, title, fixture, submit, requests } = await setup({ task });

    expect(title().value).toBe('Tarefa a');
    expect(fixture.componentInstance.hasChanges()).toBe(false);

    type(title(), 'Outro título');
    expect(fixture.componentInstance.hasChanges()).toBe(true);
    type(title(), 'Tarefa a');
    expect(fixture.componentInstance.hasChanges()).toBe(false);

    await submit();
    expect(requests[0].dueDate).toBe('2026-11-02T21:00:00.5Z');
  });
});
