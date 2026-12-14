import { Injectable, computed, effect, inject, untracked } from '@angular/core';
import { rxResource, takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { map } from 'rxjs';

import { Page } from '@features/tasks/models/page';
import { Task } from '@features/tasks/models/task';
import { DEFAULT_PAGE_SIZE } from '@features/tasks/models/task-list-query';
import { TaskApi } from './task-api';
import { TaskCommands } from './task-commands';
import { TaskListState } from './task-list.store';
import { SEARCH_MAX_LENGTH, positiveInt } from './task-query-params';

export interface ArchivedFilters {
  page: number;
  search: string;
}

function parseParams(params: ParamMap): ArchivedFilters {
  return {
    page: positiveInt(params.get('page')),
    search: (params.get('search') ?? '').trim().slice(0, SEARCH_MAX_LENGTH),
  };
}

@Injectable()
export class ArchivedTasksStore {
  private readonly api = inject(TaskApi);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly filters = toSignal(this.route.queryParamMap.pipe(map(parseParams)), {
    initialValue: { page: 1, search: '' },
  });

  private readonly tasks = rxResource({
    params: () => this.filters(),
    stream: ({ params }) =>
      this.api.list({
        page: params.page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: params.search,
        archived: true,
        sort: 'CompletedAt',
      }),
  });

  readonly page = computed<Page<Task> | null>(() =>
    this.tasks.hasValue() ? this.tasks.value() : null,
  );

  readonly state = computed<TaskListState>(() => {
    const page = this.page();
    if (!page) return this.tasks.isLoading() || !this.tasks.error() ? 'loading' : 'error';
    if (page.items.length > 0) return 'success';
    return this.filters().search ? 'noResults' : 'empty';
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

  search(search: string): void {
    this.navigate({ page: 1, search: search.trim() });
  }

  goToPage(page: number): void {
    this.navigate({ ...this.filters(), page });
  }

  reload(): void {
    this.tasks.reload();
  }

  private navigate({ page, search }: ArchivedFilters, replaceUrl = false): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { ...(page > 1 && { page }), ...(search && { search }) },
      replaceUrl,
    });
  }
}
