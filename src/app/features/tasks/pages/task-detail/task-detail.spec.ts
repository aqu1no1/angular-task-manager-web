import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { errorInterceptor } from '@core/interceptors/error.interceptor';
import { Task } from '@features/tasks/models/task';
import { translocoTesting } from '@testing/i18n';
import { taskFixture } from '@testing/tasks';
import { TaskDetail } from './task-detail';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class Blank {}

async function setup(url = '/tasks/a') {
  TestBed.configureTestingModule({
    imports: [translocoTesting()],
    providers: [
      provideHttpClient(withInterceptors([errorInterceptor])),
      provideHttpClientTesting(),
      provideRouter(
        [
          { path: 'tasks', component: Blank },
          { path: 'tasks/:id', component: TaskDetail },
        ],
        withComponentInputBinding(),
      ),
    ],
  });
  const harness = await RouterTestingHarness.create(url);
  const http = TestBed.inject(HttpTestingController);
  const element = harness.routeNativeElement as HTMLElement;
  const root = element.parentElement as HTMLElement;
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve));
    TestBed.tick();
    harness.detectChanges();
  };
  const load = async (overrides: Partial<Task> = {}) => {
    await settle();
    http.expectOne('/api/tasks/a').flush(taskFixture('a', overrides));
    await settle();
  };
  const texts = (selector: string) =>
    Array.from(element.querySelectorAll(selector)).map((item) =>
      item.textContent?.replace(/\s+/g, ' ').trim(),
    );
  const click = async (selector: string, text: string) => {
    Array.from(root.querySelectorAll<HTMLButtonElement>(selector))
      .find((button) => button.textContent?.includes(text))
      ?.click();
    await settle();
  };
  return { http, element, root, settle, load, texts, click, router: TestBed.inject(Router) };
}

describe('TaskDetail', () => {
  it.each<[string, Partial<Task>, string[], string[]]>([
    [
      'pendente',
      { status: 'Pending' },
      ['Excluir', 'Editar', 'Iniciar'],
      ['Iniciar', 'Concluir', 'Cancelar tarefa'],
    ],
    [
      'em andamento',
      { status: 'InProgress' },
      ['Excluir', 'Editar', 'Concluir'],
      ['Concluir', 'Cancelar tarefa'],
    ],
    ['concluída', { status: 'Completed' }, ['Excluir', 'Arquivar'], []],
    ['cancelada', { status: 'Cancelled' }, ['Excluir'], []],
    ['arquivada', { status: 'Completed', isArchived: true }, ['Desarquivar'], []],
  ])('%s mostra só as ações permitidas', async (_, overrides, actions, transitions) => {
    const { load, texts } = await setup();

    await load(overrides);

    expect(texts('app-task-actions button')).toEqual(actions);
    expect(texts('app-task-lifecycle button span:first-child')).toEqual(transitions);
  });

  it('arquivada avisa que é somente leitura', async () => {
    const { load, texts } = await setup();

    await load({ status: 'Completed', isArchived: true });

    expect(texts('[data-testid="notice"]')[0]).toContain('Somente leitura.');
    expect(texts('[data-testid="archived"]')).toEqual(['Sim']);
  });

  it('cancelada troca a última etapa do ciclo de vida', async () => {
    const { load, texts } = await setup();

    await load({ status: 'Cancelled' });

    expect(texts('[aria-current="step"]')).toEqual(['Cancelada Estado final']);
  });

  it('mudar o status atualiza a tela com a resposta, sem recarregar', async () => {
    const { load, click, http, settle, texts } = await setup();
    await load({ status: 'InProgress' });

    await click('app-task-actions button', 'Concluir');
    http
      .expectOne('/api/tasks/a/status')
      .flush(taskFixture('a', { status: 'Completed', completedAt: '2026-10-15T12:00:00Z' }));
    await settle();

    http.expectNone('/api/tasks/a');
    expect(texts('app-task-actions button')).toEqual(['Excluir', 'Arquivar']);
    expect(texts('[data-testid="completed-at"]')[0]).toContain('15 out 2026');
  });

  it('409 recarrega a tarefa', async () => {
    const { load, click, http, settle, texts } = await setup();
    await load({ status: 'Pending' });

    await click('app-task-actions button', 'Iniciar');
    http
      .expectOne('/api/tasks/a/status')
      .flush({ detail: 'Conflict' }, { status: 409, statusText: 'Conflict' });
    await load({ status: 'Cancelled' });
    await settle();

    expect(texts('app-task-actions button')).toEqual(['Excluir']);
  });

  it('excluir confirma e volta para a lista', async () => {
    const { load, click, http, settle, router, element } = await setup();
    await load();
    const root = element.parentElement as HTMLElement;

    await click('app-task-actions button', 'Excluir');
    http.expectNone({ method: 'DELETE', url: '/api/tasks/a' });
    expect(root.querySelector('[role="alertdialog"]')).not.toBeNull();

    await click('[role="alertdialog"] button', 'Excluir');
    http.expectOne({ method: 'DELETE', url: '/api/tasks/a' }).flush(null);
    await settle();

    expect(router.url).toBe('/tasks');
  });

  it('404 mostra que a tarefa não existe', async () => {
    const { http, settle, texts, element } = await setup();
    await settle();

    http.expectOne('/api/tasks/a').flush(null, { status: 404, statusText: 'Not Found' });
    await settle();

    expect(texts('app-empty-state h2')).toEqual(['Tarefa não encontrada']);
    expect(element.querySelector('app-empty-state a')?.getAttribute('href')).toBe('/tasks');
  });

  it('outra falha permite tentar de novo', async () => {
    const { http, settle, texts, click, load } = await setup();
    await settle();
    http.expectOne('/api/tasks/a').error(new ProgressEvent('error'));
    await settle();
    expect(texts('app-empty-state h2')).toEqual(['Não foi possível carregar a tarefa']);

    await click('app-empty-state button', 'Tentar novamente');
    await load();

    expect(texts('h1')).toEqual(['Tarefa a']);
  });

  it('Editar abre o modal e salvar atualiza o detalhe', async () => {
    const { load, click, http, settle, texts, element } = await setup();
    await load();
    const root = element.parentElement as HTMLElement;

    await click('app-task-actions button', 'Editar');
    (root.querySelector('app-edit-task-dialog button[type="submit"]') as HTMLElement).click();
    http
      .expectOne({ method: 'PUT', url: '/api/tasks/a' })
      .flush(taskFixture('a', { title: 'Novo título' }));
    await settle();

    expect(root.querySelector('app-edit-task-dialog')).toBeNull();
    expect(texts('h1')).toEqual(['Novo título']);
  });

  it.each([
    ['Pending', true],
    ['Completed', false],
  ] as const)('?edit=true com %s abre a edição: %s', async (status, opens) => {
    const { load, settle, element, router } = await setup('/tasks/a?edit=true');

    await load({ status });
    await settle();

    expect(element.parentElement?.querySelector('app-edit-task-dialog') !== null).toBe(opens);
    expect(router.url).toBe('/tasks/a');
  });
});
