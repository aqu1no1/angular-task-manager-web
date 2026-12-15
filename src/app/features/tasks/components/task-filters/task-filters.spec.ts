import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { DEFAULT_FILTERS, TaskListFilters } from '@features/tasks/data-access/task-query-params';
import { TaskSummary } from '@features/tasks/models/task-summary';
import { translocoTesting } from '@testing/i18n';
import { SEARCH_DEBOUNCE_MS, TaskFilters } from './task-filters';

@Component({
  imports: [TaskFilters],
  template: `
    <app-task-filters
      [filters]="filters()"
      [summary]="summary()"
      (changed)="changes.push($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly filters = signal<TaskListFilters>(DEFAULT_FILTERS);
  readonly summary = signal<TaskSummary | null>(null);
  changes: Partial<TaskListFilters>[] = [];
}

function setup() {
  TestBed.configureTestingModule({ imports: [translocoTesting()] });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const element = fixture.nativeElement as HTMLElement;
  const selects = () => Array.from(element.querySelectorAll('select'));
  return { fixture, element, selects, host: fixture.componentInstance };
}

describe('TaskFilters', () => {
  afterEach(() => vi.useRealTimers());

  it('o botão Filtros mostra os filtros extras e quantos estão ativos', () => {
    const { fixture, element, host } = setup();
    const toggle = Array.from(element.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Filtros'),
    ) as HTMLButtonElement;
    const extra = element.querySelector('#task-more-filters') as HTMLElement;

    expect(toggle.getAttribute('aria-controls')).toBe('task-more-filters');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(extra.className).toContain('max-lg:hidden');

    toggle.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(extra.className).not.toContain('max-lg:hidden');

    expect(toggle.textContent?.replace(/\s+/g, ' ').trim()).toBe('Filtros');
    host.filters.set({ ...DEFAULT_FILTERS, priority: 'High', overdue: true });
    fixture.detectChanges();
    expect(toggle.textContent?.replace(/\s+/g, ' ').trim()).toBe('Filtros · 2');
  });

  it('mostra os contadores das abas quando o resumo chega', () => {
    const { fixture, element, host } = setup();
    const tabs = () =>
      Array.from(element.querySelectorAll('[role="tab"]')).map((tab) =>
        tab.textContent?.replace(/\s+/g, ' ').trim(),
      );

    expect(tabs()).toEqual(['Todas', 'Pendentes', 'Em andamento', 'Concluídas', 'Canceladas']);

    host.summary.set({
      total: 32,
      pending: 12,
      inProgress: 7,
      completed: 9,
      cancelled: 4,
      overdue: 3,
      archived: 6,
    });
    fixture.detectChanges();

    expect(tabs()).toEqual([
      'Todas 32',
      'Pendentes 12',
      'Em andamento 7',
      'Concluídas 9',
      'Canceladas 4',
    ]);
  });

  it('emite o status da aba, com Todas virando null', () => {
    const { fixture, element, host } = setup();
    const tabs = element.querySelectorAll<HTMLButtonElement>('[role="tab"]');

    tabs[2].click();
    host.filters.set({ ...DEFAULT_FILTERS, status: 'InProgress' });
    fixture.detectChanges();
    tabs[0].click();

    expect(host.changes).toEqual([{ status: 'InProgress' }, { status: null }]);
  });

  it('espera parar de digitar para emitir a busca', () => {
    vi.useFakeTimers();
    const { element, host } = setup();
    const input = element.querySelector('input[type="search"]') as HTMLInputElement;

    for (const text of ['d', 'do', 'docker ']) {
      input.value = text;
      input.dispatchEvent(new Event('input'));
    }
    vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS - 1);
    expect(host.changes).toEqual([]);

    vi.advanceTimersByTime(1);
    expect(host.changes).toEqual([{ search: 'docker' }]);
  });

  it('emite prioridade, atrasadas e ordenação', () => {
    const { element, selects, host } = setup();
    const [priority, sort] = selects();

    expect(Array.from(priority.options).map((option) => option.text.trim())).toEqual([
      'Todas',
      'Alta',
      'Média',
      'Baixa',
    ]);

    priority.value = 'High';
    priority.dispatchEvent(new Event('change'));
    priority.value = 'all';
    priority.dispatchEvent(new Event('change'));
    const overdue = element.querySelector('input[type="checkbox"]') as HTMLInputElement;
    overdue.click();
    sort.value = 'DueDate';
    sort.dispatchEvent(new Event('change'));

    expect(host.changes).toEqual([
      { priority: 'High' },
      { priority: null },
      { overdue: true },
      { sort: 'DueDate' },
    ]);
  });
});
