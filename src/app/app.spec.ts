import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from './app.routes';

describe('app routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  it.each([
    ['/', 'Início'],
    ['/tasks', 'Tarefas'],
    ['/tasks/new', 'Nova tarefa'],
    ['/tasks/archived', 'Arquivadas'],
    ['/tasks/3f9c2a1e', 'Tarefa'],
    ['/rota-que-nao-existe', 'Página não encontrada'],
  ])('%s abre a página %s', async (url, heading) => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl(url);

    expect(harness.routeNativeElement?.querySelector('h1')?.textContent?.trim()).toBe(heading);
  });
});
