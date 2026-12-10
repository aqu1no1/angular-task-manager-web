import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { errorInterceptor } from '@core/interceptors/error.interceptor';
import { ToastService } from '@core/notifications/toast.service';
import { unsavedChangesGuard } from '@features/tasks/guards/unsaved-changes.guard';
import { translocoTesting } from '@testing/i18n';
import { taskFixture } from '@testing/tasks';
import { TaskNew } from './task-new';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class Blank {}

async function setup() {
  TestBed.configureTestingModule({
    imports: [translocoTesting()],
    providers: [
      provideHttpClient(withInterceptors([errorInterceptor])),
      provideHttpClientTesting(),
      provideRouter([
        { path: 'tasks', component: Blank },
        { path: 'tasks/new', component: TaskNew, canDeactivate: [unsavedChangesGuard] },
        { path: 'tasks/:id', component: Blank },
      ]),
    ],
  });
  const harness = await RouterTestingHarness.create('/tasks/new');
  const router = TestBed.inject(Router);
  const element = harness.routeNativeElement?.parentElement as HTMLElement;
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve));
    harness.detectChanges();
  };
  const title = () => element.querySelector('app-text-field input') as HTMLInputElement;
  const type = (value: string) => {
    title().value = value;
    title().dispatchEvent(new Event('input'));
    harness.detectChanges();
  };
  const click = async (text: string) => {
    Array.from(element.querySelectorAll('button'))
      .find((button) => button.textContent?.trim() === text)
      ?.click();
    await settle();
  };
  const dialog = () => element.querySelector('[role="alertdialog"]');
  return {
    router,
    element,
    settle,
    title,
    type,
    click,
    dialog,
    http: TestBed.inject(HttpTestingController),
    toasts: TestBed.inject(ToastService),
  };
}

function unload(): boolean {
  const event = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
}

describe('TaskNew', () => {
  it('cria, avisa e abre o detalhe só depois da resposta', async () => {
    const { type, click, http, toasts, router, settle } = await setup();
    type('Estudar Signals');

    await click('Criar tarefa');
    const request = http.expectOne({ method: 'POST', url: '/api/tasks' });
    expect(toasts.toasts()).toEqual([]);
    expect(router.url).toBe('/tasks/new');

    request.flush(taskFixture('nova'), { status: 201, statusText: 'Created' });
    await settle();

    expect(toasts.toasts()[0].message).toBe('Tarefa criada como Pendente');
    expect(router.url).toBe('/tasks/nova');
  });

  it('400 mantém o formulário e mostra o erro no campo', async () => {
    const { type, click, http, title, element, settle } = await setup();
    type('Estudar Signals');
    await click('Criar tarefa');

    http
      .expectOne('/api/tasks')
      .flush({ errors: { Title: ['Invalid'] } }, { status: 400, statusText: 'Bad Request' });
    await settle();

    expect(title().value).toBe('Estudar Signals');
    expect(title().getAttribute('aria-invalid')).toBe('true');
    expect(element.querySelector('app-alert')?.textContent).toContain('Revise os campos');
  });

  it('falha de rede vira toast e mantém o que foi digitado', async () => {
    const { type, click, http, title, toasts, settle } = await setup();
    type('Estudar Signals');
    await click('Criar tarefa');

    http.expectOne('/api/tasks').error(new ProgressEvent('error'));
    await settle();

    expect(toasts.toasts()[0].tone).toBe('error');
    expect(title().value).toBe('Estudar Signals');
  });

  it('sem alterações sai direto', async () => {
    const { click, router, dialog } = await setup();

    await click('Cancelar');

    expect(dialog()).toBeNull();
    expect(router.url).toBe('/tasks');
  });

  it('com alterações pergunta antes de sair', async () => {
    const { type, click, router, dialog, title } = await setup();
    type('Rascunho');

    await click('Cancelar');
    expect(dialog()?.textContent).toContain('Descartar alterações?');
    await click('Continuar editando');
    expect(dialog()).toBeNull();
    expect(router.url).toBe('/tasks/new');
    expect(title().value).toBe('Rascunho');

    await click('Cancelar');
    await click('Descartar');
    expect(router.url).toBe('/tasks');
  });

  it('avisa antes de fechar a aba só quando há alterações', async () => {
    const { type } = await setup();

    expect(unload()).toBe(false);
    type('Rascunho');
    expect(unload()).toBe(true);
  });
});
