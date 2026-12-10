import { Injectable, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';

import { TaskSummary } from '@features/tasks/models/task-summary';
import { TaskApi } from './task-api';

@Injectable({ providedIn: 'root' })
export class TaskSummaryStore {
  private readonly api = inject(TaskApi);
  private readonly resource = rxResource({ stream: () => this.api.summary() });

  readonly summary = computed<TaskSummary | null>(() =>
    this.resource.hasValue() ? this.resource.value() : null,
  );

  readonly failed = computed(() => !!this.resource.error() && !this.resource.isLoading());

  reload(): void {
    this.resource.reload();
  }
}
