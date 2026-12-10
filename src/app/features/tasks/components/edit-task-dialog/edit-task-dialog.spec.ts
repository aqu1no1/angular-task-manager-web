import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { errorInterceptor } from '@core/interceptors/error.interceptor';
import { ToastService } from '@core/notifications/toast.service';
import { Task } from '@features/tasks/models/task';
import { translocoTesting } from '@testing/i18n';
import { taskFixture } from '@testing/tasks';
import { EditTaskDialog } from './edit-task-dialog';

async function setup() {
  TestBed.configureTestingModule({
    imports: [translocoTesting()],
    providers: [
      provideHttpClient(withInterceptors([errorInterceptor])),
      provideHttpClientTesting(),
    ],
  });
  const fixture = TestBed.createComponent(EditTaskDialog);
  fixture.componentRef.setInput('task', taskFixture('a'));
  const saved: Task[] = [];
  const closed: boolean[] = [];
  fixture.componentInstance.saved.subscribe((task) => saved.push(task));
  fixture.componentInstance.closed.subscribe((outdated) => closed.push(outdated));
  document.body.appendChild(fixture.nativeElement);
  const settle = async () => {
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve));
    fixture.detectChanges();
  };
  await settle();

  const element = fixture.nativeElement as HTMLElement;
  const title = () => element.querySelector('app-text-field input') as HTMLInputElement;
  const type = (value: string) => {
    title().value = value;
    title().dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const click = async (text: string) => {
    Array.from(element.querySelectorAll('button'))
      .find((button) => button.textContent?.trim() === text)
      ?.click();
    await settle();
  };
  const confirmation = () => element.querySelector('[role="alertdialog"]');
  return {
    fixture,
    element,
    settle,
    title,
    type,
    click,
    confirmation,
    saved,
    closed,
    http: TestBed.inject(HttpTestingController),
    toasts: TestBed.inject(ToastService),
  };
}

describe('EditTaskDialog', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('salva e devolve a tarefa só depois da resposta', async () => {
    const { type, click, http, saved, settle, toasts } = await setup();
    type('Novo título');

    await click('Salvar alterações');
    const request = http.expectOne({ method: 'PUT', url: '/api/tasks/a' });
    expect(request.request.body.title).toBe('Novo título');
    expect(saved).toEqual([]);

    const updated = taskFixture('a', { title: 'Novo título' });
    request.flush(updated);
    await settle();

    expect(saved).toEqual([updated]);
    expect(toasts.toasts()[0].message).toBe('Alterações salvas');
  });

  it.each([
    [400, { errors: { Title: ['Invalid'] } }, 'Revise os campos destacados.', false],
    [409, { code: 'TASK_NOT_EDITABLE' }, 'não pode mais ser editada', true],
  ])('%i aparece no modal sem perder dados', async (status, body, message, outdated) => {
    const { type, click, http, settle, element, title, saved, closed } = await setup();
    type('Novo título');
    await click('Salvar alterações');

    http.expectOne('/api/tasks/a').flush(body, { status, statusText: 'Error' });
    await settle();

    expect(element.querySelector('[role="alert"]')?.textContent).toContain(message);
    expect(title().value).toBe('Novo título');
    expect(saved).toEqual([]);

    await click('Cancelar');
    await click('Descartar');
    expect(closed).toEqual([outdated]);
  });

  it('sem alterações fecha direto', async () => {
    const { click, closed, confirmation } = await setup();

    await click('Cancelar');

    expect(confirmation()).toBeNull();
    expect(closed).toEqual([false]);
  });

  it('com alterações, Esc pede confirmação', async () => {
    const { type, title, settle, click, closed, confirmation } = await setup();
    type('Rascunho');

    title().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await settle();
    expect(confirmation()?.textContent).toContain('Descartar alterações?');

    await click('Continuar editando');
    expect(closed).toEqual([]);
    expect(title().value).toBe('Rascunho');
  });

  it('uma atualização da tarefa por fora não apaga o que foi digitado', async () => {
    const { type, title, fixture, settle } = await setup();
    type('Rascunho');

    fixture.componentRef.setInput('task', taskFixture('a', { status: 'InProgress' }));
    await settle();

    expect(title().value).toBe('Rascunho');
  });
});
