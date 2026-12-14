import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { errorInterceptor } from '@core/interceptors/error.interceptor';
import { ToastService } from '@core/notifications/toast.service';
import { TaskCommand } from '@features/tasks/domain/task-rules';
import { translocoTesting } from '@testing/i18n';
import { taskFixture } from '@testing/tasks';
import { TaskChange, TaskCommands } from './task-commands';

function setup() {
  TestBed.configureTestingModule({
    imports: [translocoTesting()],
    providers: [
      provideHttpClient(withInterceptors([errorInterceptor])),
      provideHttpClientTesting(),
    ],
  });
  const commands = TestBed.inject(TaskCommands);
  const changes: TaskChange[] = [];
  commands.changes.subscribe((change) => changes.push(change));
  return {
    commands,
    changes,
    http: TestBed.inject(HttpTestingController),
    toasts: TestBed.inject(ToastService),
  };
}

const task = taskFixture('a');

describe('TaskCommands', () => {
  it.each<[TaskCommand, string, string, unknown, string]>([
    ['start', 'PATCH', '/api/tasks/a/status', { status: 'InProgress' }, 'Tarefa iniciada'],
    ['complete', 'PATCH', '/api/tasks/a/status', { status: 'Completed' }, 'Tarefa concluída'],
    ['archive', 'POST', '/api/tasks/a/archive', null, 'Tarefa arquivada'],
    ['unarchive', 'POST', '/api/tasks/a/unarchive', null, '“Tarefa a” voltou para a lista'],
  ])(
    '%s chama a API e só mostra sucesso depois da resposta',
    (command, method, url, body, text) => {
      const { commands, changes, http, toasts } = setup();

      commands.request(command, task);
      const request = http.expectOne(url);
      expect(request.request.method).toBe(method);
      expect(request.request.body).toEqual(body);
      expect(commands.isBusy('a')).toBe(true);
      expect(toasts.toasts()).toEqual([]);

      request.flush(task);

      expect(commands.isBusy('a')).toBe(false);
      expect(toasts.toasts()[0].message).toBe(text);
      expect(changes).toEqual([{ id: 'a', command, task, failed: false }]);
    },
  );

  it('não repete a ação enquanto a API responde', () => {
    const { commands, http } = setup();

    commands.request('start', task);
    commands.request('start', task);

    expect(http.match('/api/tasks/a/status')).toHaveLength(1);
  });

  it.each([
    ['cancel', '/api/tasks/a/status'],
    ['delete', '/api/tasks/a'],
  ] as const)('%s só chama a API depois de confirmar', (command, url) => {
    const { commands, http } = setup();

    commands.request(command, task);
    http.expectNone(url);
    expect(commands.confirmation()).toEqual({ command, task });

    commands.dismiss();
    commands.confirm();
    http.expectNone(url);

    commands.request(command, task);
    commands.confirm();
    http.expectOne(url).flush(null);
    expect(commands.confirmation()).toBeNull();
  });

  it('arquivar oferece Desfazer, que desarquiva', () => {
    const { commands, http, toasts } = setup();
    commands.request('archive', task);
    http.expectOne('/api/tasks/a/archive').flush(task);

    const [toast] = toasts.toasts();
    expect(toast.action?.label).toBe('Desfazer');
    toasts.runAction(toast.id);

    expect(http.match('/api/tasks/a/unarchive')).toHaveLength(1);
  });

  it('desarquivar oferece Ver, que abre a tarefa', () => {
    const { commands, http, toasts } = setup();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    commands.request('unarchive', task);
    http.expectOne('/api/tasks/a/unarchive').flush(task);

    const [toast] = toasts.toasts();
    expect(toast.action?.label).toBe('Ver');
    toasts.runAction(toast.id);

    expect(navigate).toHaveBeenCalledWith(['/tasks', 'a']);
  });

  it('409 mostra o texto do catálogo e avisa para recarregar', () => {
    const { commands, changes, http, toasts } = setup();

    commands.request('complete', task);
    http
      .expectOne('/api/tasks/a/status')
      .flush(
        { detail: 'Invalid transition', code: 'INVALID_TRANSITION' },
        { status: 409, statusText: 'Conflict' },
      );

    const [toast] = toasts.toasts();
    expect(toast.tone).toBe('error');
    expect(toast.description).toContain('Essa mudança de status não é permitida.');
    expect(changes).toEqual([{ id: 'a', command: 'complete', task: null, failed: true }]);
  });

  it('falha de rede mostra o erro sem recarregar', () => {
    const { commands, changes, http, toasts } = setup();

    commands.request('start', task);
    http.expectOne('/api/tasks/a/status').error(new ProgressEvent('error'));

    expect(toasts.toasts()[0].description).toContain('Sem conexão com a API.');
    expect(changes).toEqual([]);
    expect(commands.isBusy('a')).toBe(false);
  });
});
