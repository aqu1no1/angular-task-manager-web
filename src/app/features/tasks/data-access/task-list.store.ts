import { Injectable, computed, effect, inject, untracked } from '@angular/core';
import { rxResource, takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';

import { ApiError } from '@core/http/api-error';
import { Page } from '@features/tasks/models/page';
import { Task } from '@features/tasks/models/task';
import { TaskApi } from './task-api';
import { TaskCommands } from './task-commands';
import {
  DEFAULT_FILTERS,
  TaskListFilters,
  hasActiveFilters,
  parseTaskListParams,
  toTaskListParams,
  toTaskListQuery,
} from './task-query-params';
import { TaskSummaryStore } from './task-summary.store';

export type TaskListState = 'loading' | 'error' | 'empty' | 'noResults' | 'success';

@Injectable()
export class TaskListStore {
  private readonly api = inject(TaskApi);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly summaryStore = inject(TaskSummaryStore);

  readonly filters = toSignal(this.route.queryParamMap.pipe(map(parseTaskListParams)), {
    initialValue: DEFAULT_FILTERS,
  });
  readonly summary = this.summaryStore.summary;
  readonly hasFilters = computed(() => hasActiveFilters(this.filters()));

  private readonly tasks = rxResource({
    params: () => toTaskListQuery(this.filters()),
    stream: ({ params }) => this.api.list(params),
  });

  readonly page = computed<Page<Task> | null>(() =>
    this.tasks.hasValue() ? this.tasks.value() : null,
  );

  readonly error = computed<ApiError | null>(() => {
    const error = this.tasks.error();
    if (!error) return null;
    return error instanceof ApiError ? error : new ApiError(0, error.message);
  });

  readonly state = computed<TaskListState>(() => {
    if (this.tasks.isLoading() && !this.tasks.hasValue()) return 'loading';
    if (this.error()) return 'error';
    const page = this.page();
    if (!page || page.items.length > 0) return 'success';
    return this.hasFilters() || this.filters().page > 1 ? 'noResults' : 'empty';
  });

  constructor() {
    inject(TaskCommands)
      .changes.pipe(takeUntilDestroyed())
      .subscribe(() => this.tasks.reload());

    effect(() => {
      const page = this.page();
      if (!page || page.items.length > 0 || page.totalCount === 0) return;
      untracked(() => this.navigate({ ...this.filters(), page: page.totalPages }, true));
    });
  }

  update(changes: Partial<TaskListFilters>): void {
    this.navigate({ ...this.filters(), page: 1, ...changes });
  }

  goToPage(page: number): void {
    this.update({ page });
  }

  clearFilters(): void {
    this.update({ ...DEFAULT_FILTERS, sort: this.filters().sort });
  }

  reload(): void {
    this.tasks.reload();
    this.summaryStore.reload();
  }

  private navigate(filters: TaskListFilters, replaceUrl = false): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: toTaskListParams(filters),
      replaceUrl,
    });
  }
}
