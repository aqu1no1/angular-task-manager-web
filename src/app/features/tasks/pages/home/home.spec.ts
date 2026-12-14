import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  TestRequest,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { errorInterceptor } from '@core/interceptors/error.interceptor';
import { ToastService } from '@core/notifications/toast.service';
import { TimeProvider } from '@core/time/time-provider';
import { Task } from '@features/tasks/models/task';
import { translocoTesting } from '@testing/i18n';
import { pageFixture, summaryFixture, taskFixture } from '@testing/tasks';
import { Home } from './home';

const at = (day: number, hour = 12) => new Date(2026, 9, day, hour).toISOString();

type Block = 'attention' | 'pending' | 'inProgress' | 'lastCompleted';

const MATCHERS: Record<Block, [string, string]> = {
  attention: ['overdue', 'true'],
  pending: ['status', 'Pending'],
  inProgress: ['status', 'InProgress'],
  lastCompleted: ['status', 'Completed'],
};

async function setup(hour = 9) {
  TestBed.configureTestingModule({
    imports: [translocoTesting()],
    providers: [
      provideHttpClient(withInterceptors([errorInterceptor])),
      provideHttpClientTesting(),
      provideRouter([]),
      { provide: TimeProvider, useValue: { now: () => new Date(2026, 9, 22, hour) } },
    ],
  });
  const fixture = TestBed.createComponent(Home);
  const http = TestBed.inject(HttpTestingController);
  const element = fixture.nativeElement as HTMLElement;
  const settle = async () => {
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve));
    TestBed.tick();
    fixture.detectChanges();
  };
  const request = (block: Block): TestRequest =>
    http.expectOne(
      ({ method, url, params }) =>
        method === 'GET' &&
        url === '/api/tasks' &&
        params.get(MATCHERS[block][0]) === MATCHERS[block][1],
    );
  const flush = (lists: Partial<Record<Block, Task[]>> = {}) => {
    for (const block of Object.keys(MATCHERS) as Block[]) {
      request(block).flush(pageFixture(lists[block] ?? []));
    }
  };
  const summary = () => http.expectOne('/api/tasks/summary');
  const text = (selector: string) =>
    element.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();
  await settle();
  return { fixture, http, element, settle, request, flush, summary, text };
}

describe('Home', () => {
  it.each([
    [9, 'Bom dia. Vamos ao que importa hoje.'],
    [15, 'Boa tarde. Vamos ao que importa hoje.'],
    [21, 'Boa noite. Vamos ao que importa hoje.'],
  ])('às %i h cumprimenta com "%s"', async (hour, expected) => {
    const { text } = await setup(hour);

    expect(text('h1')).toBe(expected);
    expect(text('[data-testid="today"]')).toBe('quinta-feira, 22 de outubro');
  });

  it('mostra o resumo e as listas', async () => {
    const { summary, flush, settle, text, element } = await setup();

    summary().flush(summaryFixture);
    flush({
      attention: [taskFixture('atrasada', { dueDate: at(19), isOverdue: true })],
      pending: [
        taskFixture('vencida', { dueDate: at(19) }),
        taskFixture('depois', { dueDate: at(28) }),
        taskFixture('sem prazo'),
      ],
      inProgress: [taskFixture('antes', { dueDate: at(24), status: 'InProgress' })],
      lastCompleted: [taskFixture('feita', { status: 'Completed', completedAt: at(15) })],
    });
    await settle();

    expect(text('app-summary-cards a:last-child')).toBe('Atrasadas 3');
    expect(text('[data-testid="overview-text"]')).toBe(
      '9 de 28 tarefas ativas concluídas · 4 canceladas',
    );
    expect(text('app-attention-list section > div a')).toContain('há 3 dias');
    const upcoming = Array.from(element.querySelectorAll('app-upcoming-list section > div a'));
    expect(upcoming.map((link) => link.getAttribute('href'))).toEqual([
      '/tasks/antes',
      '/tasks/depois',
    ]);
    expect(upcoming[0].textContent).toContain('em 2 dias');
    expect(text('app-last-completed p')).toMatch(/Tarefa feita ?· 15 out/);
  });

  it('carregando mostra esqueletos em cada bloco', async () => {
    const { element } = await setup();

    expect(element.querySelector('[data-testid="summary-loading"]')).not.toBeNull();
    expect(element.querySelectorAll('[data-testid="block-loading"]')).toHaveLength(2);
  });

  it('um bloco com erro não derruba os outros e pode ser repetido', async () => {
    const { summary, request, settle, element, text } = await setup();

    summary().flush(summaryFixture);
    request('attention').error(new ProgressEvent('error'));
    request('pending').flush(pageFixture([taskFixture('a', { dueDate: at(24) })]));
    request('inProgress').flush(pageFixture([]));
    request('lastCompleted').flush(pageFixture([]));
    await settle();

    expect(text('app-attention-list [role="alert"]')).toContain('Não foi possível carregar');
    expect(element.querySelector('app-summary-cards')).not.toBeNull();
    expect(element.querySelectorAll('app-upcoming-list section > div a')).toHaveLength(1);

    element.querySelector<HTMLButtonElement>('app-attention-list [role="alert"] button')?.click();
    await settle();
    request('attention').flush(pageFixture([]));
    await settle();

    expect(text('app-attention-list [data-testid="block-empty"]')).toBe('Nenhuma tarefa atrasada.');
  });

  it('resumo com erro mantém as listas', async () => {
    const { summary, flush, settle, text, element } = await setup();

    summary().error(new ProgressEvent('error'));
    flush();
    await settle();

    expect(text('app-empty-state h2')).toBe('Não foi possível carregar o resumo');
    expect(element.querySelector('app-upcoming-list')).not.toBeNull();
  });

  it('sem tarefas convida a criar a primeira', async () => {
    const { summary, settle, text, element } = await setup();

    summary().flush({ ...summaryFixture, total: 0 });
    await settle();

    expect(text('h1')).toBe('Bom dia. Vamos começar?');
    expect(text('app-empty-state h2')).toBe('Nenhuma tarefa ainda');
    expect(element.querySelector('app-quick-create')).toBeNull();
  });

  it('a criação rápida valida, cria e atualiza a página', async () => {
    const { summary, flush, settle, element, http, text } = await setup();
    summary().flush(summaryFixture);
    flush();
    await settle();
    const input = element.querySelector('app-quick-create input') as HTMLInputElement;
    const submit = async (title: string) => {
      input.value = title;
      input.dispatchEvent(new Event('input'));
      element.querySelector<HTMLButtonElement>('app-quick-create button')?.click();
      await settle();
    };

    await submit('EF');
    expect(text('#quick-create-error')).toBe('O título precisa ter entre 3 e 100 caracteres.');

    await submit('Estudar Signals');
    const create = http.expectOne({ method: 'POST', url: '/api/tasks' });
    expect(create.request.body).toEqual({
      title: 'Estudar Signals',
      description: null,
      priority: 'Medium',
      dueDate: null,
    });
    create.flush(taskFixture('nova'));
    await settle();

    expect(input.value).toBe('');
    expect(TestBed.inject(ToastService).toasts()[0].action?.label).toBe('Abrir');
    summary().flush(summaryFixture);
    flush();
  });

  it('arquivar a última concluída traz a próxima', async () => {
    const { summary, flush, settle, element, http, text } = await setup();
    summary().flush(summaryFixture);
    flush({ lastCompleted: [taskFixture('a', { status: 'Completed', completedAt: at(15) })] });
    await settle();

    element.querySelector<HTMLButtonElement>('app-last-completed button')?.click();
    http.expectOne('/api/tasks/a/archive').flush(taskFixture('a', { isArchived: true }));
    await settle();
    flush({ lastCompleted: [taskFixture('b', { status: 'Completed', completedAt: at(14) })] });
    await settle();

    expect(text('app-last-completed p')).toContain('Tarefa b');
  });
});
