import { ChangeDetectionStrategy, Component, inject, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

import { ToastService } from '@core/notifications/toast.service';
import { DiscardChanges } from '@features/tasks/components/discard-changes/discard-changes';
import { TaskForm } from '@features/tasks/components/task-form/task-form';
import { TaskLifecycleHelp } from '@features/tasks/components/task-lifecycle-help/task-lifecycle-help';
import { TaskApi } from '@features/tasks/data-access/task-api';
import { TaskSave } from '@features/tasks/data-access/task-save';
import { CanLeave } from '@features/tasks/guards/unsaved-changes.guard';
import { CreateTaskRequest } from '@features/tasks/models/task-requests';
import { Breadcrumb } from '@shared/ui/breadcrumb/breadcrumb';

/**
 * Tela de criação de tarefa, com o formulário e o painel do ciclo de vida.
 *
 * Depois que a API confirma, mostra o toast e abre o detalhe da tarefa criada.
 * Se a API recusar, os erros aparecem no formulário sem perder o que foi
 * digitado. Sair com algo digitado pede confirmação, tanto pelos links da
 * aplicação quanto ao fechar ou recarregar a aba.
 *
 * Carregada sob demanda pela rota `/tasks/new` em `app.routes.ts`.
 *
 * @example
 * ```html
 * <a routerLink="/tasks/new">{{ 'nav.newTask' | transloco }}</a>
 * ```
 */
@Component({
  selector: 'app-task-new',
  imports: [Breadcrumb, DiscardChanges, TaskForm, TaskLifecycleHelp, TranslocoPipe],
  providers: [TaskSave],
  host: { '(window:beforeunload)': 'onBeforeUnload($event)' },
  template: `
    <main class="mx-auto flex max-w-6xl flex-col gap-7 px-6 pt-10 pb-12 sm:px-12">
      <header class="flex flex-col gap-3">
        <app-breadcrumb
          [parents]="[{ label: 'nav.tasks' | transloco, link: '/tasks' }]"
          [current]="'tasks.new.title' | transloco"
        />
        <h1 class="text-display tracking-[-0.02em]">{{ 'tasks.new.title' | transloco }}</h1>
        <p class="text-ink-muted">{{ 'tasks.new.subtitle' | transloco }}</p>
      </header>
      <div class="flex flex-wrap items-start gap-6">
        <app-task-form
          class="min-w-0 flex-[999_1_480px] rounded-card border border-line bg-surface lg:max-w-180"
          [submitLabel]="'tasks.new.submit' | transloco"
          [saving]="save.saving()"
          [problem]="save.problem()"
          (submitted)="create($event)"
          (cancelled)="cancel()"
        />
        <app-task-lifecycle-help class="flex-[1_1_280px] lg:max-w-95" />
      </div>
    </main>
    <app-discard-changes />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskNew implements CanLeave {
  private readonly api = inject(TaskApi);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly form = viewChild.required(TaskForm);
  private readonly discard = viewChild.required(DiscardChanges);
  private created = false;

  protected readonly save = inject(TaskSave);

  canLeave(): boolean | Promise<boolean> {
    return this.created || !this.form().hasChanges() || this.discard().ask();
  }

  protected create(request: CreateTaskRequest): void {
    this.save.run(this.api.create(request), (task) => {
      this.created = true;
      this.toasts.success(this.transloco.translate('tasks.toasts.created'));
      void this.router.navigate(['/tasks', task.id], { replaceUrl: true });
    });
  }

  protected cancel(): void {
    void this.router.navigate(['/tasks']);
  }

  protected onBeforeUnload(event: BeforeUnloadEvent): void {
    if (!this.created && this.form().hasChanges()) event.preventDefault();
  }
}
