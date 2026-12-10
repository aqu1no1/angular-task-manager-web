import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { Task } from '@features/tasks/models/task';
import { TaskApi } from './task-api';

const task: Task = {
  id: '3f9c2a1e',
  title: 'Criar migration InitialCreate',
  description: null,
  status: 'Pending',
  priority: 'High',
  dueDate: null,
  completedAt: null,
  isArchived: false,
  isOverdue: false,
  createdAt: '2026-10-20T12:00:00Z',
  updatedAt: '2026-10-20T12:00:00Z',
};

describe('TaskApi', () => {
  let api: TaskApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(TaskApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista sem parâmetros quando a consulta está vazia', async () => {
    const result = firstValueFrom(api.list());

    const request = http.expectOne('/api/tasks');
    expect(request.request.method).toBe('GET');
    expect(request.request.params.keys()).toEqual([]);
    request.flush({ items: [task], page: 1, pageSize: 20, totalCount: 1, totalPages: 1 });

    expect((await result).items).toEqual([task]);
  });

  it('monta a query string com os filtros e ignora os vazios', () => {
    api
      .list({
        page: 2,
        pageSize: 8,
        status: 'InProgress',
        priority: 'High',
        search: 'docker',
        overdue: true,
        archived: false,
        sort: 'DueDate',
      })
      .subscribe();

    const request = http.expectOne((req) => req.url === '/api/tasks');
    expect(request.request.urlWithParams).toBe(
      '/api/tasks?page=2&pageSize=8&status=InProgress&priority=High&search=docker&overdue=true&sort=DueDate',
    );
    request.flush({ items: [], page: 2, pageSize: 8, totalCount: 0, totalPages: 0 });
  });

  it('não envia busca vazia', () => {
    api.list({ search: '', archived: true }).subscribe();

    const request = http.expectOne((req) => req.url === '/api/tasks');
    expect(request.request.urlWithParams).toBe('/api/tasks?archived=true');
    request.flush({ items: [], page: 1, pageSize: 20, totalCount: 0, totalPages: 0 });
  });

  it('busca o resumo', () => {
    api.summary().subscribe();

    const request = http.expectOne('/api/tasks/summary');
    expect(request.request.method).toBe('GET');
    request.flush({});
  });

  it('busca uma tarefa pelo id', () => {
    api.get('3f9c2a1e').subscribe();

    const request = http.expectOne('/api/tasks/3f9c2a1e');
    expect(request.request.method).toBe('GET');
    request.flush(task);
  });

  it('cria com POST e o corpo do formulário', () => {
    const body = {
      title: 'Nova',
      description: null,
      priority: 'Medium' as const,
      dueDate: '2026-10-28T21:00:00Z',
    };

    api.create(body).subscribe();

    const request = http.expectOne('/api/tasks');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(body);
    request.flush(task, { status: 201, statusText: 'Created' });
  });

  it('edita com PUT', () => {
    const body = {
      title: 'Editada',
      description: 'Texto',
      priority: 'Low' as const,
      dueDate: null,
    };

    api.update('3f9c2a1e', body).subscribe();

    const request = http.expectOne('/api/tasks/3f9c2a1e');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(body);
    request.flush(task);
  });

  it('muda o status com PATCH', () => {
    api.changeStatus('3f9c2a1e', 'Completed').subscribe();

    const request = http.expectOne('/api/tasks/3f9c2a1e/status');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ status: 'Completed' });
    request.flush(task);
  });

  it.each([
    ['archive', '/api/tasks/3f9c2a1e/archive'],
    ['unarchive', '/api/tasks/3f9c2a1e/unarchive'],
  ] as const)('%s com POST sem corpo', (method, url) => {
    api[method]('3f9c2a1e').subscribe();

    const request = http.expectOne(url);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toBeNull();
    request.flush(task);
  });

  it('exclui com DELETE', async () => {
    const result = firstValueFrom(api.delete('3f9c2a1e'));

    const request = http.expectOne('/api/tasks/3f9c2a1e');
    expect(request.request.method).toBe('DELETE');
    request.flush(null, { status: 204, statusText: 'No Content' });

    expect(await result).toBeNull();
  });
});
