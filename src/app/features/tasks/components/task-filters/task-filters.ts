import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';

import {
  LIST_SORTS,
  ListSort,
  SEARCH_MAX_LENGTH,
  TaskListFilters,
} from '@features/tasks/data-access/task-query-params';
import { TASK_STATUSES, TaskPriority, TaskStatus } from '@features/tasks/models/task';
import { TaskSummary } from '@features/tasks/models/task-summary';
import { Checkbox } from '@shared/ui/checkbox/checkbox';
import { SearchField } from '@shared/ui/search-field/search-field';
import { Select, SelectOption } from '@shared/ui/select/select';
import { TabOption, Tabs } from '@shared/ui/tabs/tabs';

export const SEARCH_DEBOUNCE_MS = 300;

const ALL = 'all';

const PRIORITY_ORDER: readonly TaskPriority[] = ['High', 'Medium', 'Low'];

const SUMMARY_KEYS: Record<TaskStatus, keyof TaskSummary> = {
  Pending: 'pending',
  InProgress: 'inProgress',
  Completed: 'completed',
  Cancelled: 'cancelled',
};

/**
 * Filtros da lista de tarefas: abas por status com contador, busca,
 * prioridade, "Somente atrasadas" e ordenação.
 *
 * Os valores exibidos vêm de `filters`, que a página lê da URL, e cada mudança
 * sai em `changed` só com o que mudou. A busca espera o usuário parar de
 * digitar por 300 ms antes de emitir. Os contadores das abas vêm do resumo da
 * API e somem enquanto ele não chega.
 *
 * @example
 * ```html
 * <app-task-filters [filters]="store.filters()" [summary]="store.summary()" (changed)="store.update($event)" />
 * ```
 */
@Component({
  selector: 'app-task-filters',
  imports: [Checkbox, SearchField, Select, Tabs, TranslocoPipe],
  host: { class: 'flex flex-col gap-6' },
  template: `
    <app-tabs
      [tabs]="tabs()"
      [selected]="filters().status ?? all"
      [label]="'tasks.list.tabsLabel' | transloco"
      [controls]="controls()"
      (selectedChange)="onStatus($event)"
    />
    <div class="flex flex-wrap items-center gap-2">
      <app-search-field
        class="flex-[1_1_320px]"
        [label]="'tasks.list.searchLabel' | transloco"
        [placeholder]="'tasks.list.search' | transloco"
        [maxLength]="searchMaxLength"
        [value]="search()"
        (valueChange)="onSearch($event)"
      />
      <app-select
        [label]="'tasks.list.priority' | transloco"
        [options]="priorityOptions()"
        [value]="filters().priority ?? all"
        (valueChange)="onPriority($event)"
      />
      <app-checkbox
        [label]="'tasks.list.onlyOverdue' | transloco"
        [checked]="filters().overdue"
        (checkedChange)="changed.emit({ overdue: $event })"
      />
      <app-select
        [label]="'tasks.list.sortLabel' | transloco"
        [options]="sortOptions()"
        [value]="filters().sort"
        (valueChange)="changed.emit({ sort: $any($event) })"
      />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskFilters {
  private readonly transloco = inject(TranslocoService);
  private readonly translation = toSignal(this.transloco.selectTranslation());
  private readonly searches = new Subject<string>();

  /** Filtros atuais, lidos da URL. */
  readonly filters = input.required<TaskListFilters>();
  /** Resumo da API para os contadores das abas; `null` esconde os contadores. @default null */
  readonly summary = input<TaskSummary | null>(null);
  /** Id da tabela que as abas controlam. @default '' */
  readonly controls = input('');
  /** Emite só os filtros que mudaram. */
  readonly changed = output<Partial<TaskListFilters>>();

  protected readonly all = ALL;
  protected readonly searchMaxLength = SEARCH_MAX_LENGTH;
  protected readonly search = linkedSignal(() => this.filters().search);

  protected readonly tabs = computed<TabOption[]>(() => {
    this.translation();
    const summary = this.summary();
    return [
      { value: ALL, label: this.t('tasks.list.tabs.all'), count: summary?.total },
      ...TASK_STATUSES.map((status) => ({
        value: status,
        label: this.t(`tasks.list.tabs.${status}`),
        count: summary?.[SUMMARY_KEYS[status]],
      })),
    ];
  });

  protected readonly priorityOptions = computed<SelectOption[]>(() => {
    this.translation();
    return [
      { value: ALL, label: this.t('tasks.list.priorityAll') },
      ...PRIORITY_ORDER.map((priority) => ({
        value: priority,
        label: this.t(`tasks.priority.${priority}`),
      })),
    ];
  });

  protected readonly sortOptions = computed<SelectOption[]>(() => {
    this.translation();
    return LIST_SORTS.map((sort: ListSort) => ({
      value: sort,
      label: this.t(`tasks.list.sort.${sort}`),
    }));
  });

  constructor() {
    this.searches
      .pipe(
        debounceTime(SEARCH_DEBOUNCE_MS),
        distinctUntilChanged(),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe((search) => {
        if (search.trim() !== this.filters().search) this.changed.emit({ search: search.trim() });
      });
  }

  protected onSearch(value: string): void {
    this.search.set(value);
    this.searches.next(value);
  }

  protected onStatus(value: string): void {
    this.changed.emit({ status: value === ALL ? null : (value as TaskStatus) });
  }

  protected onPriority(value: string): void {
    this.changed.emit({ priority: value === ALL ? null : (value as TaskPriority) });
  }

  private t(key: string): string {
    return this.transloco.translate(key);
  }
}
