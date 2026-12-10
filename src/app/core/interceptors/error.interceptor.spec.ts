import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { ApiError, apiErrorMessageKey } from '@core/http/api-error';
import { errorInterceptor } from './error.interceptor';

const problem = 'application/problem+json';

describe('errorInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controller.verify());

  async function failWith(url: string, respond: (url: string) => void): Promise<unknown> {
    const result = firstValueFrom(http.get(url)).catch((error: unknown) => error);
    respond(url);
    return result;
  }

  function flushProblem(status: number, statusText: string, body: object) {
    return (url: string) =>
      controller
        .expectOne(url)
        .flush(body, { status, statusText, headers: { 'Content-Type': problem } });
  }

  it('400 traz os erros por campo em camelCase', async () => {
    const error = (await failWith(
      '/api/tasks',
      flushProblem(400, 'Bad Request', {
        title: 'One or more validation errors occurred.',
        errors: { Title: ['The field Title must be a string with a minimum length of 3.'] },
        traceId: '00-4bf92f35-01',
      }),
    )) as ApiError;

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(400);
    expect(error.fieldErrors).toEqual({
      title: ['The field Title must be a string with a minimum length of 3.'],
    });
    expect(error.traceId).toBe('00-4bf92f35-01');
    expect(apiErrorMessageKey(error)).toBe('errors.http.400');
  });

  it('404 vira a mensagem de tarefa inexistente', async () => {
    const error = (await failWith(
      '/api/tasks/x',
      flushProblem(404, 'Not Found', { title: 'Not Found', status: 404 }),
    )) as ApiError;

    expect(error.status).toBe(404);
    expect(error.detail).toBe('Not Found');
    expect(error.fieldErrors).toEqual({});
    expect(apiErrorMessageKey(error)).toBe('errors.http.404');
  });

  it('409 usa o detail e, quando vier, o code da API', async () => {
    const error = (await failWith(
      '/api/tasks/x',
      flushProblem(409, 'Conflict', {
        title: 'Business rule violation',
        detail: 'Completed tasks cannot be edited.',
        code: 'TASK_NOT_EDITABLE',
        traceId: '00-abc',
      }),
    )) as ApiError;

    expect(error.detail).toBe('Completed tasks cannot be edited.');
    expect(error.code).toBe('TASK_NOT_EDITABLE');
    expect(apiErrorMessageKey(error)).toBe('errors.api.TASK_NOT_EDITABLE');
  });

  it('409 sem code cai na mensagem por status', async () => {
    const error = (await failWith(
      '/api/tasks/x',
      flushProblem(409, 'Conflict', { detail: 'Archived.', code: 'SOMETHING_NEW' }),
    )) as ApiError;

    expect(apiErrorMessageKey(error)).toBe('errors.http.409');
  });

  it('500 sem corpo vira o erro genérico do servidor', async () => {
    const error = (await failWith('/api/tasks', (url) =>
      controller.expectOne(url).flush(null, { status: 500, statusText: 'Server Error' }),
    )) as ApiError;

    expect(error.status).toBe(500);
    expect(error.detail).toBeNull();
    expect(error.traceId).toBeNull();
    expect(apiErrorMessageKey(error)).toBe('errors.http.500');
  });

  it('erro de rede vira status 0', async () => {
    const error = (await failWith('/api/tasks', (url) =>
      controller.expectOne(url).error(new ProgressEvent('error')),
    )) as ApiError;

    expect(error).toBeInstanceOf(ApiError);
    expect(error.isNetworkError).toBe(true);
    expect(apiErrorMessageKey(error)).toBe('errors.http.network');
  });

  it('não mexe em requisições fora da API', async () => {
    const error = await failWith('/i18n/en.json', (url) =>
      controller.expectOne(url).flush(null, { status: 404, statusText: 'Not Found' }),
    );

    expect(error).not.toBeInstanceOf(ApiError);
  });
});
