import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { errorInterceptor } from '@core/interceptors/error.interceptor';
import { ToastService } from '@core/notifications/toast.service';
import { TaskSummaryStore } from '@features/tasks/data-access/task-summary.store';
import { Task } from '@features/tasks/models/task';
import { translocoTesting } from '@testing/i18n';
import { pageFixture, summaryFixture, taskFixture } from '@testing/tasks';
import { TaskArchived } from './task-archived';

const archived = (id: string) =>
  taskFixture(id, {
    status: 'Completed',
    isArchived: true,
    completedAt: '2026-10-12T12:00:00Z',
  });

const page = (items: Task[], number = 1, total = items.length) =>
  pageFixture(items, number, total, 20);

async function setup(url = '/tasks/archived') {
  TestBed.configureTestingModule({
    imports: [translocoTesting()],
    providers: [
      provideHttpClient(withInterceptors([errorInterceptor])),
      provideHttpClientTesting(),
      provideRouter([{ path: 'tasks/archived', component: TaskArchived }]),
    ],
  });
  const harness = await RouterTestingHarness.create(url);
  const http = TestBed.inject(HttpTestingController);
  const element = harness.routeNativeElement as HTMLElement;
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve));
    TestBed.tick();
    harness.detectChanges();
  };
  const listRequest = async () => {
    await settle();
    return http.expectOne((request) => request.url === '/api/tasks');
  };
  const text = (selector: string) =>
    element.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    element.querySelector<HTMLButtonElement>(selector)?.click();
    await settle();
  };
  return { http, element, settle, listRequest, text, click, router: TestBed.inject(Router) };
}

describe('TaskArchived', () => {
  it('pede as arquivadas por data de conclusão, com a busca e a página da URL', async () => {
    const { listRequest } = await setup('/tasks/archived?search=docker&page=2');

    expect((await listRequest()).request.urlWithParams).toBe(
      '/api/tasks?page=2&pageSize=20&search=docker&archived=true&sort=CompletedAt',
    );
  });

  it('mostra as tarefas com a data de conclusão e o total', async () => {
    const { listRequest, settle, element, text } = await setup();

    (await listRequest()).flush(page([archived('a'), archived('b')]));
    await settle();

    expect(element.querySelectorAll('[data-testid="archived-row"]')).toHaveLength(2);
    expect(text('[data-testid="archived-row"]')).toContain('12 out 2026');
    expect(text('[data-testid="showing"]')).toBe('2 tarefas arquivadas');
  });

  it('desarquivar avisa, recarrega a lista e atualiza os contadores', async () => {
    const { listRequest, settle, click, http, text } = await setup();
    const summary = TestBed.inject(TaskSummaryStore);
    await settle();
    http.expectOne('/api/tasks/summary').flush(summaryFixture);
    (await listRequest()).flush(page([archived('a')]));
    await settle();

    await click('[data-testid="archived-row"] button');
    http.expectOne('/api/tasks/a/unarchive').flush(taskFixture('a', { status: 'Completed' }));
    (await listRequest()).flush(page([]));
    http.expectOne('/api/tasks/summary').flush({ ...summaryFixture, archived: 5 });
    await settle();

    expect(TestBed.inject(ToastService).toasts()[0].message).toBe('“Tarefa a” voltou para a lista');
    expect(summary.summary()?.archived).toBe(5);
    expect(text('app-empty-state h2')).toBe('Nenhuma tarefa arquivada');
  });

  it('busca sem resultado pode ser limpa', async () => {
    const { listRequest, settle, click, text, router } = await setup(
      '/tasks/archived?search=docker',
    );
    (await listRequest()).flush(page([]));
    await settle();
    expect(text('app-empty-state')).toContain('corresponde a “docker”');

    await click('app-empty-state button');

    expect(router.url).toBe('/tasks/archived');
  });

  it('se a API falha tenta de novo', async () => {
    const { listRequest, settle, click, text, element } = await setup();
    (await listRequest()).error(new ProgressEvent('error'));
    await settle();
    expect(text('app-empty-state h2')).toBe('Não foi possível carregar as arquivadas');

    await click('app-empty-state button');
    (await listRequest()).flush(page([archived('a')]));
    await settle();

    expect(element.querySelectorAll('[data-testid="archived-row"]')).toHaveLength(1);
  });
});
