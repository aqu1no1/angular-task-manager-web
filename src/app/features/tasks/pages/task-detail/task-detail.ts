import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { LocalDatePipe } from '@core/i18n/local-date.pipe';
import { EditTaskDialog } from '@features/tasks/components/edit-task-dialog/edit-task-dialog';
import { PriorityIndicator } from '@features/tasks/components/priority-indicator/priority-indicator';
import { TaskActions } from '@features/tasks/components/task-actions/task-actions';
import { TaskConfirmations } from '@features/tasks/components/task-confirmations/task-confirmations';
import { TaskDetailsCard } from '@features/tasks/components/task-details-card/task-details-card';
import { TaskLifecycle } from '@features/tasks/components/task-lifecycle/task-lifecycle';
import { TaskStatusBadge } from '@features/tasks/components/task-status-badge/task-status-badge';
import { TaskCommands } from '@features/tasks/data-access/task-commands';
import { TaskDetailStore } from '@features/tasks/data-access/task-detail.store';
import { canEdit } from '@features/tasks/domain/task-rules';
import { CanLeave } from '@features/tasks/guards/unsaved-changes.guard';
import { Task } from '@features/tasks/models/task';
import { PHONE_BOTTOM_BAR_SPACE } from '@layout/bottom-bar/bottom-bar';
import { MobileAppBar } from '@layout/header/mobile-app-bar/mobile-app-bar';
import { Button } from '@shared/ui/button/button';
import { EmptyState } from '@shared/ui/empty-state/empty-state';
import { Icon } from '@shared/ui/icon/icon';
import { Skeleton } from '@shared/ui/skeleton/skeleton';

/**
 * Detalhe de uma tarefa, com as ações permitidas para o status dela.
 *
 * Mostra descrição, ciclo de vida e datas. Mudar o status, arquivar ou
 * desarquivar atualiza a tela com a resposta da API, sem recarregar; excluir
 * volta para a lista. Concluídas, canceladas e arquivadas mostram um aviso do
 * que ainda é possível. Se o id não existe, aparece "Tarefa não encontrada"; em
 * outras falhas, o erro com Tentar novamente.
 *
 * Editar abre o modal sobre o detalhe; `?edit=true`, usado pelo menu da lista,
 * já chega com ele aberto quando o status permite. Sair da página com
 * alterações no modal pede confirmação.
 *
 * No celular, a barra superior tem o botão de voltar para a lista e as ações
 * ficam fixas no rodapé.
 *
 * Carregada sob demanda pela rota `/tasks/:id` em `app.routes.ts`.
 *
 * @example
 * ```html
 * <a [routerLink]="['/tasks', task.id]">{{ task.title }}</a>
 * ```
 */
@Component({
  selector: 'app-task-detail',
  imports: [
    Button,
    EditTaskDialog,
    EmptyState,
    Icon,
    LocalDatePipe,
    MobileAppBar,
    PriorityIndicator,
    RouterLink,
    Skeleton,
    TaskActions,
    TaskConfirmations,
    TaskDetailsCard,
    TaskLifecycle,
    TaskStatusBadge,
    TranslocoPipe,
  ],
  providers: [TaskDetailStore],
  template: `
    <app-mobile-app-bar
      leading="back"
      [title]="'tasks.detail.title' | transloco"
      (leave)="back()"
    />
    <main
      class="mx-auto flex max-w-6xl flex-col gap-7 px-4 pt-6 pb-12 sm:px-8 sm:pt-10 lg:px-12"
      [class]="bottomBarSpace"
      [attr.aria-busy]="store.state() === 'loading'"
    >
      @if (store.state() !== 'success') {
        <h1 class="sr-only">{{ 'tasks.detail.title' | transloco }}</h1>
      }
      @if (store.state() !== 'notFound') {
        <a
          routerLink="/tasks"
          class="-mb-3 inline-flex items-center gap-1.5 self-start rounded-sm text-support text-ink-muted hover:text-ink max-sm:hidden"
        >
          <app-icon name="arrow-left" />{{ 'tasks.detail.back' | transloco }}
        </a>
      }
      @switch (store.state()) {
        @case ('loading') {
          <div
            class="flex flex-col gap-7"
            role="status"
            [attr.aria-label]="'tasks.detail.loading' | transloco"
          >
            <div class="flex flex-col gap-4">
              <app-skeleton width="min(420px, 80%)" height="28px" />
              <app-skeleton width="240px" height="16px" tone="soft" />
            </div>
            <div class="flex flex-wrap items-start gap-6">
              <app-skeleton class="flex-[999_1_480px]" height="280px" tone="soft" />
              <app-skeleton class="flex-[1_1_300px]" height="280px" tone="soft" />
            </div>
          </div>
        }
        @case ('notFound') {
          <app-empty-state
            icon="search"
            [title]="'tasks.detail.notFoundTitle' | transloco"
            [description]="'errors.http.404' | transloco"
          >
            <a appButton emptyStateAction variant="secondary" routerLink="/tasks">
              <app-icon name="arrow-left" />{{ 'tasks.detail.back' | transloco }}
            </a>
          </app-empty-state>
        }
        @case ('error') {
          <app-empty-state
            role="alert"
            icon="alert"
            tone="danger"
            [title]="'tasks.detail.loadErrorTitle' | transloco"
            [description]="'tasks.list.loadErrorText' | transloco"
          >
            <button
              appButton
              emptyStateAction
              variant="secondary"
              type="button"
              (click)="store.reload()"
            >
              <app-icon name="retry" />{{ 'common.actions.retry' | transloco }}
            </button>
          </app-empty-state>
        }
        @case ('success') {
          @if (store.task(); as task) {
            <header class="flex flex-wrap items-start justify-between gap-4">
              <div class="flex min-w-0 flex-[1_1_420px] flex-col gap-3">
                <h1 class="text-display tracking-[-0.02em] wrap-anywhere">{{ task.title }}</h1>
                <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <app-task-status-badge [status]="task.status" [archived]="task.isArchived" />
                  <app-priority-indicator [priority]="task.priority" />
                  <span
                    class="inline-flex items-center gap-1.5 text-support"
                    [class]="task.isOverdue ? 'font-medium text-warning' : 'text-ink-2'"
                    data-testid="due"
                  >
                    <app-icon [name]="task.isOverdue ? 'alert' : 'calendar'" [size]="14" />
                    @if (task.dueDate) {
                      {{
                        (task.isOverdue ? 'tasks.dueDate.overdue' : 'tasks.detail.dueAt')
                          | transloco: { date: (task.dueDate | localDate: 'dateTime') }
                      }}
                    } @else {
                      {{ 'common.noDueDate' | transloco }}
                    }
                  </span>
                </div>
              </div>
              <app-task-actions
                [task]="task"
                [busy]="commands.isBusy(task.id)"
                (command)="commands.request($event, task)"
                (edit)="editing.set(true)"
              />
            </header>

            @if (notice(); as message) {
              <p
                class="flex items-start gap-2.5 rounded-field px-4 py-3 text-support"
                [class]="
                  task.isArchived ? 'bg-accent-soft text-accent-strong' : 'bg-fill text-ink-2'
                "
                data-testid="notice"
              >
                <app-icon class="mt-0.5" [name]="task.isArchived ? 'lock' : 'info'" />
                {{ message | transloco }}
              </p>
            }

            <div class="flex flex-wrap items-start gap-6">
              <div class="flex min-w-0 flex-[999_1_480px] flex-col gap-6">
                <section
                  aria-labelledby="description-title"
                  class="flex flex-col gap-3 rounded-card border border-line bg-surface p-6"
                >
                  <h2 id="description-title" class="text-section">
                    {{ 'tasks.detail.description' | transloco }}
                  </h2>
                  @if (task.description) {
                    <p
                      class="max-w-160 leading-[1.65] wrap-anywhere whitespace-pre-line text-ink-2"
                    >
                      {{ task.description }}
                    </p>
                  } @else {
                    <p class="text-ink-3">{{ 'tasks.detail.noDescription' | transloco }}</p>
                  }
                </section>
                <app-task-lifecycle
                  [task]="task"
                  [busy]="commands.isBusy(task.id)"
                  (command)="commands.request($event, task)"
                />
              </div>
              <app-task-details-card class="min-w-0 flex-[1_1_300px] lg:max-w-100" [task]="task" />
            </div>
          }
        }
      }
    </main>
    @if (editing() && store.task(); as task) {
      <app-edit-task-dialog [task]="task" (saved)="onSaved($event)" (closed)="onClosed($event)" />
    }
    <app-task-confirmations />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskDetail implements CanLeave {
  private readonly router = inject(Router);
  private readonly dialog = viewChild(EditTaskDialog);
  protected readonly store = inject(TaskDetailStore);
  protected readonly commands = inject(TaskCommands);

  /** Id da tarefa, vindo da rota. */
  readonly id = input.required<string>();
  /** `true` na URL abre a edição assim que a tarefa carrega. @default undefined */
  readonly edit = input<string>();

  protected readonly editing = signal(false);
  protected readonly bottomBarSpace = PHONE_BOTTOM_BAR_SPACE;

  protected readonly notice = computed(() => {
    const task = this.store.task();
    if (task?.isArchived) return 'tasks.detail.readOnly';
    if (task?.status === 'Completed') return 'tasks.detail.completedFinal';
    return task?.status === 'Cancelled' ? 'tasks.detail.cancelledFinal' : null;
  });

  constructor() {
    effect(() => {
      const id = this.id();
      untracked(() => this.store.load(id));
    });

    effect(() => {
      const task = this.store.task();
      if (!task || !this.edit()) return;
      untracked(() => {
        this.editing.set(canEdit(task));
        void this.router.navigate(['/tasks', task.id], { replaceUrl: true });
      });
    });
  }

  canLeave(): boolean | Promise<boolean> {
    return this.dialog()?.canLeave() ?? true;
  }

  protected back(): void {
    void this.router.navigate(['/tasks']);
  }

  protected onSaved(task: Task): void {
    this.store.set(task);
    this.editing.set(false);
  }

  protected onClosed(outdated: boolean): void {
    this.editing.set(false);
    if (outdated) this.store.reload();
  }
}
