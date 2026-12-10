import { Injectable, Signal, computed, inject } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, forkJoin, map } from 'rxjs';

import { TimeProvider } from '@core/time/time-provider';
import { Task } from '@features/tasks/models/task';
import { MAX_PAGE_SIZE, TaskListQuery } from '@features/tasks/models/task-list-query';
import { TaskApi } from './task-api';
import { TaskCommands } from './task-commands';
import { TaskSummaryStore } from './task-summary.store';

export const HOME_LIST_SIZE = 3;

export type BlockState = 'loading' | 'error' | 'empty' | 'success';

export interface HomeBlockData {
  tasks: Signal<readonly Task[]>;
  state: Signal<BlockState>;
  reload: () => void;
}

function dueTime(task: Task): number {
  return new Date(task.dueDate ?? 0).getTime();
}

export function upcomingTasks(tasks: readonly Task[], now: Date): Task[] {
  return tasks
    .filter((task) => task.dueDate && dueTime(task) >= now.getTime())
    .toSorted((a, b) => dueTime(a) - dueTime(b))
    .slice(0, HOME_LIST_SIZE);
}

@Injectable()
export class HomeStore {
  private readonly api = inject(TaskApi);
  private readonly time = inject(TimeProvider);
  private readonly summaryStore = inject(TaskSummaryStore);

  readonly summary = this.summaryStore.summary;
  readonly summaryState = computed<BlockState>(() => {
    const summary = this.summary();
    if (summary) return summary.total === 0 ? 'empty' : 'success';
    return this.summaryStore.failed() ? 'error' : 'loading';
  });

  readonly attention = this.block(() =>
    this.items({ overdue: true, sort: 'DueDate', pageSize: HOME_LIST_SIZE }),
  );

  readonly upcoming = this.block(() =>
    forkJoin([
      this.items({ status: 'Pending', sort: 'DueDate', pageSize: MAX_PAGE_SIZE }),
      this.items({ status: 'InProgress', sort: 'DueDate', pageSize: MAX_PAGE_SIZE }),
    ]).pipe(map((lists) => upcomingTasks(lists.flat(), this.time.now()))),
  );

  readonly lastCompleted = this.block(() =>
    this.items({ status: 'Completed', sort: 'CompletedAt', pageSize: 1 }),
  );

  constructor() {
    inject(TaskCommands)
      .changes.pipe(takeUntilDestroyed())
      .subscribe(() => this.reloadLists());
  }

  reloadSummary(): void {
    this.summaryStore.reload();
  }

  reloadLists(): void {
    this.attention.reload();
    this.upcoming.reload();
    this.lastCompleted.reload();
  }

  private items(query: TaskListQuery): Observable<Task[]> {
    return this.api.list(query).pipe(map((page) => page.items));
  }

  private block(stream: () => Observable<Task[]>): HomeBlockData {
    const resource = rxResource({ stream });
    const tasks = computed<readonly Task[]>(() => (resource.hasValue() ? resource.value() : []));
    return {
      tasks,
      state: computed(() => {
        if (resource.hasValue()) return tasks().length > 0 ? 'success' : 'empty';
        return resource.error() && !resource.isLoading() ? 'error' : 'loading';
      }),
      reload: () => void resource.reload(),
    };
  }
}
