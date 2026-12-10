import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NavigationEnd, Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { filter, firstValueFrom } from 'rxjs';

import { errorInterceptor } from '@core/interceptors/error.interceptor';
import { Task } from '@features/tasks/models/task';
import { TaskSummary } from '@features/tasks/models/task-summary';
import { translocoTesting } from '@testing/i18n';
import { TaskList } from './task-list';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class Blank {}

const summary: TaskSummary = {
  total: 32,
  pending: 12,
  inProgress: 7,
  completed: 9,
  cancelled: 4,
  overdue: 3,
  archived: 6,
};

function task(id: string, overrides: Partial<Task> = {}): Task {
  return {
    id,
    title: `Tarefa ${id}`,
    description: 'Descrição',
    status: 'Pending',
    priority: 'Medium',
    dueDate: null,
    completedAt: null,
    isArchived: false,
    isOverdue: false,
    createdAt: '2026-10-20T12:00:00Z',
    updatedAt: '2026-10-20T12:00:00Z',
    ...overrides,
  };
}

function page(items: Task[], pageNumber = 1, totalCount = items.length) {
  return {
    items,
    page: pageNumber,
    pageSize: 8,
    totalCount,
    totalPages: Math.ceil(totalCount / 8),
  };
}

async function setup(url = '/tasks') {
  TestBed.configureTestingModule({
    imports: [translocoTesting()],
    providers: [
      provideHttpClient(withInterceptors([errorInterceptor])),
      provideHttpClientTesting(),
      provideRouter([
        { path: 'tasks', component: TaskList },
        { path: 'tasks/new', component: Blank },
        { path: 'tasks/:id', component: Blank },
      ]),
    ],
  });
  const harness = await RouterTestingHarness.create(url);
  const http = TestBed.inject(HttpTestingController);
  const router = TestBed.inject(Router);

  const render = async () => {
    await new Promise((resolve) => setTimeout(resolve));
    TestBed.tick();
    harness.detectChanges();
  };
  const element = () => harness.routeNativeElement as HTMLElement;
  const listRequest = async () => {
    await render();
    return http.expectOne((request) => request.url === '/api/tasks');
  };
  const flushSummary = () => {
    http.match('/api/tasks/summary').forEach((request) => request.flush(summary));
  };
  const navigation = () =>
    firstValueFrom(router.events.pipe(filter((event) => event instanceof NavigationEnd)));
  const text = (selector: string) =>
    element().querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();

  return { harness, http, router, render, element, listRequest, flushSummary, navigation, text };
}

describe('TaskList', () => {
  it('lê os filtros da URL e monta a consulta da API', async () => {
    const { listRequest } = await setup(
      '/tasks?status=Pending&priority=High&search=docker&overdue=true&sort=DueDate&page=2',
    );

    expect((await listRequest()).request.urlWithParams).toBe(
      '/api/tasks?page=2&pageSize=8&status=Pending&priority=High&search=docker&overdue=true&sort=DueDate',
    );
  });

  it('mostra esqueleto enquanto carrega', async () => {
    const { listRequest, element } = await setup();

    await listRequest();

    expect(element().querySelectorAll('[data-testid="skeleton-row"]')).toHaveLength(4);
    expect(element().querySelector('#task-results')?.getAttribute('aria-busy')).toBe('true');
  });

  it('mostra as tarefas, o total do resumo e o intervalo', async () => {
    const { listRequest, flushSummary, render, element, text } = await setup();

    (await listRequest()).flush(page([task('a'), task('b', { status: 'InProgress' })], 1, 10));
    flushSummary();
    await render();

    expect(element().querySelectorAll('app-task-row')).toHaveLength(2);
    expect(element().querySelector('app-task-row a')?.getAttribute('href')).toBe('/tasks/a');
    expect(text('[data-testid="task-count"]')).toBe('32 tarefas · 3 atrasadas');
    expect(text('[data-testid="showing"]')).toBe('Mostrando 1–2 de 10');
    expect(text('[role="tab"][aria-selected="true"]')).toBe('Todas 32');
  });

  it('mudar um filtro grava na URL e volta para a página 1', async () => {
    const { listRequest, render, element, router, navigation } = await setup('/tasks?page=3');
    (await listRequest()).flush(page([task('a')], 3, 17));
    await render();

    const done = navigation();
    const tab = Array.from(element().querySelectorAll<HTMLButtonElement>('[role="tab"]')).find(
      (button) => button.textContent?.includes('Concluídas'),
    );
    tab?.click();
    await done;

    expect(router.url).toBe('/tasks?status=Completed');
    expect((await listRequest()).request.urlWithParams).toBe(
      '/api/tasks?page=1&pageSize=8&status=Completed&sort=Newest',
    );
  });

  it('a paginação grava a página na URL mantendo os filtros', async () => {
    const { listRequest, render, element, router, navigation } =
      await setup('/tasks?priority=High');
    (await listRequest()).flush(page([task('a')], 1, 20));
    await render();

    const done = navigation();
    (element().querySelector('button[aria-label="Página 2"]') as HTMLButtonElement).click();
    await done;

    expect(router.url).toBe('/tasks?page=2&priority=High');
  });

  it('sem tarefas convida a criar a primeira', async () => {
    const { listRequest, render, text, element } = await setup();

    (await listRequest()).flush(page([]));
    await render();

    expect(text('app-empty-state h2')).toBe('Nenhuma tarefa ainda');
    expect(element().querySelector('app-empty-state a')?.getAttribute('href')).toBe('/tasks/new');
  });

  it('com filtros sem resultado oferece limpar os filtros, mantendo a ordenação', async () => {
    const { listRequest, render, text, element, router, navigation } = await setup(
      '/tasks?search=docker&priority=High&sort=DueDate',
    );
    (await listRequest()).flush(page([]));
    await render();

    expect(text('app-empty-state h2')).toBe('Nenhuma tarefa encontrada');

    const done = navigation();
    const clear = Array.from(
      element().querySelectorAll<HTMLButtonElement>('app-empty-state button'),
    ).find((button) => button.textContent?.includes('Limpar filtros'));
    clear?.click();
    await done;

    expect(router.url).toBe('/tasks?sort=DueDate');
  });

  it('se a API falha mostra o erro e tenta de novo', async () => {
    const { listRequest, render, text, element } = await setup();

    (await listRequest()).error(new ProgressEvent('error'));
    await render();

    expect(element().querySelector('app-empty-state')?.getAttribute('role')).toBe('alert');
    expect(text('app-empty-state h2')).toBe('Não foi possível carregar as tarefas');

    (element().querySelector('app-empty-state button') as HTMLButtonElement).click();
    (await listRequest()).flush(page([task('a')]));
    await render();

    expect(element().querySelectorAll('app-task-row')).toHaveLength(1);
  });
});
