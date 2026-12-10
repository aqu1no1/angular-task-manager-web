import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoService } from '@jsverse/transloco';
import { Observable } from 'rxjs';

import { ApiError, apiErrorMessageKey } from '@core/http/api-error';
import { ToastService } from '@core/notifications/toast.service';
import { Task } from '@features/tasks/models/task';
import { TaskSummaryStore } from './task-summary.store';

const FORM_STATUSES = [400, 404, 409];

@Injectable()
export class TaskSave {
  private readonly destroyRef = inject(DestroyRef);
  private readonly summary = inject(TaskSummaryStore);
  private readonly toasts = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly running = signal(false);
  private readonly failure = signal<ApiError | null>(null);

  readonly saving = this.running.asReadonly();
  readonly problem = this.failure.asReadonly();

  run(request: Observable<Task>, onSaved: (task: Task) => void): void {
    if (this.running()) return;
    this.running.set(true);
    this.failure.set(null);
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (task) => {
        this.running.set(false);
        this.summary.reload();
        onSaved(task);
      },
      error: (error: unknown) => {
        this.running.set(false);
        this.fail(error instanceof ApiError ? error : new ApiError(0, null));
      },
    });
  }

  private fail(problem: ApiError): void {
    if (FORM_STATUSES.includes(problem.status)) {
      this.failure.set(problem);
      return;
    }
    this.toasts.error(
      this.transloco.translate('tasks.form.saveFailed'),
      this.transloco.translate(apiErrorMessageKey(problem)),
    );
  }
}
