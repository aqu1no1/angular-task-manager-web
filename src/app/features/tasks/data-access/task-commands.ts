import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { Observable, Subject, map } from 'rxjs';

import { ApiError, apiErrorMessageKey } from '@core/http/api-error';
import { ToastAction, ToastService } from '@core/notifications/toast.service';
import { TaskCommand } from '@features/tasks/domain/task-rules';
import { Task } from '@features/tasks/models/task';
import { TaskApi } from './task-api';
import { TaskSummaryStore } from './task-summary.store';

export type ConfirmedCommand = Extract<TaskCommand, 'cancel' | 'delete'>;

export interface Confirmation {
  command: ConfirmedCommand;
  task: Task;
}

export interface TaskChange {
  id: string;
  command: TaskCommand;
  task: Task | null;
  failed: boolean;
}

const SUCCESS_KEYS: Record<TaskCommand, string> = {
  start: 'tasks.toasts.started',
  complete: 'tasks.toasts.completed',
  cancel: 'tasks.toasts.cancelled',
  archive: 'tasks.toasts.archived',
  unarchive: 'tasks.toasts.unarchived',
  delete: 'tasks.toasts.deleted',
};

function needsConfirmation(command: TaskCommand): command is ConfirmedCommand {
  return command === 'cancel' || command === 'delete';
}

@Injectable({ providedIn: 'root' })
export class TaskCommands {
  private readonly api = inject(TaskApi);
  private readonly router = inject(Router);
  private readonly summary = inject(TaskSummaryStore);
  private readonly toasts = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly busyIds = signal<ReadonlySet<string>>(new Set());
  private readonly pending = signal<Confirmation | null>(null);
  private readonly subject = new Subject<TaskChange>();

  readonly confirmation = this.pending.asReadonly();
  readonly changes = this.subject.asObservable();

  isBusy(id: string): boolean {
    return this.busyIds().has(id);
  }

  request(command: TaskCommand, task: Task): void {
    if (this.isBusy(task.id)) return;
    if (needsConfirmation(command)) {
      this.pending.set({ command, task });
      return;
    }
    this.execute(command, task);
  }

  confirm(): void {
    const confirmation = this.pending();
    if (confirmation && !this.isBusy(confirmation.task.id)) {
      this.execute(confirmation.command, confirmation.task);
    }
  }

  dismiss(): void {
    this.pending.set(null);
  }

  private execute(command: TaskCommand, task: Task): void {
    this.setBusy(task.id, true);
    this.call(command, task.id).subscribe({
      next: (updated) => {
        this.finish(task.id);
        this.notifySuccess(command, updated ?? task);
        this.summary.reload();
        this.subject.next({ id: task.id, command, task: updated, failed: false });
      },
      error: (error: unknown) => {
        this.finish(task.id);
        const problem = error instanceof ApiError ? error : new ApiError(0, null);
        this.toasts.error(
          this.transloco.translate('tasks.toasts.actionFailed'),
          this.transloco.translate(apiErrorMessageKey(problem)),
        );
        if (problem.status === 404 || problem.status === 409) {
          this.summary.reload();
          this.subject.next({ id: task.id, command, task: null, failed: true });
        }
      },
    });
  }

  private call(command: TaskCommand, id: string): Observable<Task | null> {
    switch (command) {
      case 'start':
        return this.api.changeStatus(id, 'InProgress');
      case 'complete':
        return this.api.changeStatus(id, 'Completed');
      case 'cancel':
        return this.api.changeStatus(id, 'Cancelled');
      case 'archive':
        return this.api.archive(id);
      case 'unarchive':
        return this.api.unarchive(id);
      case 'delete':
        return this.api.delete(id).pipe(map(() => null));
    }
  }

  private notifySuccess(command: TaskCommand, task: Task): void {
    const message = this.transloco.translate<string>(SUCCESS_KEYS[command], { title: task.title });
    this.toasts.success(message, this.followUp(command, task));
  }

  private followUp(command: TaskCommand, task: Task): ToastAction | undefined {
    if (command === 'archive') {
      return {
        label: this.transloco.translate('common.actions.undo'),
        run: () => this.request('unarchive', task),
      };
    }
    if (command === 'unarchive' && this.router.url !== `/tasks/${task.id}`) {
      return {
        label: this.transloco.translate('common.actions.view'),
        run: () => void this.router.navigate(['/tasks', task.id]),
      };
    }
    return undefined;
  }

  private finish(id: string): void {
    this.setBusy(id, false);
    if (this.pending()?.task.id === id) this.pending.set(null);
  }

  private setBusy(id: string, busy: boolean): void {
    this.busyIds.update((ids) => {
      const next = new Set(ids);
      if (busy) next.add(id);
      else next.delete(id);
      return next;
    });
  }
}
