import { Injectable, computed, inject, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';

import { ApiError } from '@core/http/api-error';
import { Task } from '@features/tasks/models/task';
import { TaskApi } from './task-api';
import { TaskCommands } from './task-commands';

export type TaskDetailState = 'loading' | 'notFound' | 'error' | 'success';

@Injectable()
export class TaskDetailStore {
  private readonly api = inject(TaskApi);
  private readonly router = inject(Router);
  private readonly id = signal<string | undefined>(undefined);

  private readonly resource = rxResource({
    params: () => this.id(),
    stream: ({ params }) => this.api.get(params),
  });

  readonly task = computed<Task | null>(() =>
    this.resource.hasValue() ? this.resource.value() : null,
  );

  readonly state = computed<TaskDetailState>(() => {
    if (this.task()) return 'success';
    const error = this.resource.error();
    if (!error || this.resource.isLoading()) return 'loading';
    return error instanceof ApiError && error.status === 404 ? 'notFound' : 'error';
  });

  constructor() {
    inject(TaskCommands)
      .changes.pipe(takeUntilDestroyed())
      .subscribe((change) => {
        if (change.id !== this.id()) return;
        if (change.task) this.set(change.task);
        else if (change.failed) this.reload();
        else void this.router.navigate(['/tasks'], { replaceUrl: true });
      });
  }

  load(id: string): void {
    this.id.set(id);
  }

  set(task: Task): void {
    this.resource.set(task);
  }

  reload(): void {
    this.resource.reload();
  }
}
