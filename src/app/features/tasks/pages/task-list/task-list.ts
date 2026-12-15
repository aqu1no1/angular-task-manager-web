import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { Viewport } from '@core/viewport/viewport';
import { TaskConfirmations } from '@features/tasks/components/task-confirmations/task-confirmations';
import { TaskFilters } from '@features/tasks/components/task-filters/task-filters';
import { TASK_GRID } from '@features/tasks/components/task-row/task-row';
import { TaskTable } from '@features/tasks/components/task-table/task-table';
import { TaskListStore } from '@features/tasks/data-access/task-list.store';
import { PHONE_BOTTOM_BAR, PHONE_BOTTOM_BAR_SPACE } from '@layout/bottom-bar/bottom-bar';
import { MobileAppBar } from '@layout/header/mobile-app-bar/mobile-app-bar';
import { pageRange } from '@features/tasks/models/page';
import { Button } from '@shared/ui/button/button';
import { EmptyState } from '@shared/ui/empty-state/empty-state';
import { Icon } from '@shared/ui/icon/icon';
import { Pagination } from '@shared/ui/pagination/pagination';
import { Skeleton } from '@shared/ui/skeleton/skeleton';

/**
 * Lista de tarefas ativas, com abas por status, busca, prioridade, "Somente
 * atrasadas", ordenação e paginação.
 *
 * Os filtros moram na URL (`?status=Pending&search=docker&page=2`), então
 * recarregar ou compartilhar o link mantém a mesma visão; mudar qualquer
 * filtro volta para a página 1. O total e os contadores das abas vêm de
 * `/api/tasks/summary`. Enquanto a API responde, mostra linhas em esqueleto;
 * sem tarefas, um convite para criar a primeira; com filtros sem resultado, a
 * opção de limpar; e, se a API falhar, o erro com Tentar novamente.
 *
 * Cada linha tem a ação rápida do status e o menu "Mais ações". Depois de uma
 * ação, a lista e os contadores são recarregados sem voltar ao esqueleto.
 *
 * No celular, a barra superior toma o lugar do título, as tarefas viram cards
 * e Nova tarefa fica fixo no rodapé.
 *
 * Carregada sob demanda pela rota `/tasks` em `app.routes.ts`.
 *
 * @example
 * ```html
 * <a routerLink="/tasks" [queryParams]="{ status: 'Pending' }">{{ 'tasks.list.tabs.Pending' | transloco }}</a>
 * ```
 */
@Component({
  selector: 'app-task-list',
  imports: [
    Button,
    EmptyState,
    Icon,
    MobileAppBar,
    Pagination,
    RouterLink,
    Skeleton,
    TaskConfirmations,
    TaskFilters,
    TaskTable,
    TranslocoPipe,
  ],
  providers: [TaskListStore],
  template: `
    <app-mobile-app-bar [title]="'tasks.list.title' | transloco" />
    <main
      class="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-6 pb-12 sm:px-8 sm:pt-10 lg:px-12"
      [class]="bottomBarSpace"
    >
      <header class="flex flex-wrap items-end justify-between gap-4 max-sm:contents">
        <div class="flex flex-col gap-1.5 max-sm:sr-only">
          <h1 class="text-display tracking-[-0.02em]">{{ 'tasks.list.title' | transloco }}</h1>
          @if (store.summary(); as summary) {
            <p class="text-ink-muted" data-testid="task-count">
              {{ 'tasks.list.count' | transloco: { count: summary.total } }}
              @if (summary.overdue > 0) {
                ·
                <span class="font-medium text-warning">
                  {{ 'tasks.list.overdueCount' | transloco: { count: summary.overdue } }}
                </span>
              }
            </p>
          }
        </div>
        <div [class]="bottomBar">
          <a appButton class="max-sm:flex-1" routerLink="/tasks/new">
            <app-icon name="plus" [strokeWidth]="2" />
            {{ 'nav.newTask' | transloco }}
          </a>
        </div>
      </header>

      <app-task-filters
        [filters]="store.filters()"
        [summary]="store.summary()"
        controls="task-results"
        (changed)="store.update($event)"
      />

      <section id="task-results" [attr.aria-busy]="store.state() === 'loading'">
        @switch (store.state()) {
          @case ('loading') {
            @if (viewport.phone()) {
              <div
                class="flex flex-col gap-2"
                role="status"
                [attr.aria-label]="'tasks.list.loading' | transloco"
              >
                @for (row of skeletonRows; track row) {
                  <div
                    class="flex flex-col gap-3 rounded-card border border-line bg-surface p-3.5"
                    data-testid="skeleton-row"
                  >
                    <app-skeleton width="70%" />
                    <app-skeleton width="45%" height="20px" tone="soft" />
                    <app-skeleton width="35%" tone="soft" />
                  </div>
                }
              </div>
            } @else {
              <div
                class="overflow-hidden rounded-card border border-line bg-surface"
                role="status"
                [attr.aria-label]="'tasks.list.loading' | transloco"
              >
                <div [class]="grid + ' h-11 bg-[#FAFAFB]'">
                  <app-skeleton width="30%" height="8px" tone="soft" />
                </div>
                @for (row of skeletonRows; track row) {
                  <div
                    [class]="grid + ' border-t border-line-soft py-4'"
                    data-testid="skeleton-row"
                  >
                    <div class="flex flex-col gap-2">
                      <app-skeleton width="60%" />
                      <app-skeleton width="40%" height="8px" tone="soft" />
                    </div>
                    <app-skeleton width="80px" height="20px" />
                    <app-skeleton class="max-lg:hidden" width="60px" />
                    <app-skeleton width="90px" />
                    <app-skeleton class="justify-self-end" width="90px" height="28px" />
                  </div>
                }
              </div>
            }
          }
          @case ('error') {
            <app-empty-state
              role="alert"
              icon="alert"
              tone="danger"
              [title]="'tasks.list.loadErrorTitle' | transloco"
              [description]="'tasks.list.loadErrorText' | transloco"
            >
              <button
                appButton
                emptyStateAction
                variant="secondary"
                type="button"
                (click)="store.reload()"
              >
                <app-icon name="retry" />
                {{ 'common.actions.retry' | transloco }}
              </button>
            </app-empty-state>
          }
          @case ('empty') {
            <app-empty-state
              [title]="'tasks.home.emptyTitle' | transloco"
              [description]="'tasks.home.emptyText' | transloco"
            >
              <a appButton emptyStateAction routerLink="/tasks/new">
                <app-icon name="plus" [strokeWidth]="2" />
                {{ 'nav.newTask' | transloco }}
              </a>
            </app-empty-state>
          }
          @case ('noResults') {
            <app-empty-state
              icon="search"
              [title]="'tasks.list.emptyTitle' | transloco"
              [description]="'tasks.list.emptyText' | transloco"
            >
              <div emptyStateAction class="flex flex-wrap justify-center gap-2">
                <button appButton variant="secondary" type="button" (click)="store.clearFilters()">
                  {{ 'common.actions.clearFilters' | transloco }}
                </button>
                <a appButton routerLink="/tasks/new">{{ 'nav.newTask' | transloco }}</a>
              </div>
            </app-empty-state>
          }
          @case ('success') {
            @if (store.page(); as page) {
              <div
                class="overflow-hidden rounded-card border border-line bg-surface max-sm:overflow-visible max-sm:border-0 max-sm:bg-transparent"
              >
                <app-task-table [tasks]="page.items" />
                <div
                  class="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft px-5 py-3 max-sm:border-0 max-sm:px-0"
                >
                  <span class="text-support text-ink-muted" data-testid="showing">
                    {{ 'tasks.list.showing' | transloco: range() }}
                  </span>
                  <app-pagination
                    [page]="page.page"
                    [totalPages]="page.totalPages"
                    (pageChange)="store.goToPage($event)"
                  />
                </div>
              </div>
            }
          }
        }
      </section>
    </main>
    <app-task-confirmations />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskList {
  protected readonly store = inject(TaskListStore);
  protected readonly viewport = inject(Viewport);
  protected readonly bottomBar = PHONE_BOTTOM_BAR;
  protected readonly bottomBarSpace = PHONE_BOTTOM_BAR_SPACE;
  protected readonly grid = TASK_GRID;
  protected readonly skeletonRows = [1, 2, 3, 4];

  protected readonly range = computed(() => pageRange(this.store.page()));
}
