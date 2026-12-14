import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { TitleStrategy, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { TimeProvider } from '@core/time/time-provider';
import { translocoTesting } from '@testing/i18n';
import { routes } from './app.routes';
import { TranslatedTitleStrategy } from '@core/i18n/translated-title-strategy';

describe('app routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [translocoTesting()],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(routes, withComponentInputBinding()),
        { provide: TimeProvider, useValue: { now: () => new Date(2026, 9, 22, 9) } },
        { provide: TitleStrategy, useExisting: TranslatedTitleStrategy },
      ],
    });
  });

  it.each([
    ['/', 'Bom dia. Vamos ao que importa hoje.'],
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

  it('traduz o título da aba', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/tasks/new');

    expect(TestBed.inject(Title).getTitle()).toBe('Nova tarefa · Task Manager');
  });
});
