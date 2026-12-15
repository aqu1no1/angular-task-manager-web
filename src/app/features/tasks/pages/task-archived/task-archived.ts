import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Subject, debounceTime } from 'rxjs';

import { ArchivedTable } from '@features/tasks/components/archived-table/archived-table';
import { SEARCH_DEBOUNCE_MS } from '@features/tasks/components/task-filters/task-filters';
import { ArchivedTasksStore } from '@features/tasks/data-access/archived-tasks.store';
import { SEARCH_MAX_LENGTH } from '@features/tasks/data-access/task-query-params';
import { pageRange } from '@features/tasks/models/page';
import { MobileAppBar } from '@layout/header/mobile-app-bar/mobile-app-bar';
import { Button } from '@shared/ui/button/button';
import { EmptyState } from '@shared/ui/empty-state/empty-state';
import { Icon } from '@shared/ui/icon/icon';
import { Pagination } from '@shared/ui/pagination/pagination';
import { SearchField } from '@shared/ui/search-field/search-field';
import { Skeleton } from '@shared/ui/skeleton/skeleton';

/**
 * Lista de tarefas arquivadas, da concluída mais recente para a mais antiga,
 * com busca e paginação.
 *
 * A busca e a página ficam na URL (`?search=docker&page=2`). Desarquivar tira a
 * tarefa daqui, devolve para a lista principal e atualiza os contadores do
 * menu. Trata carregando, nenhuma arquivada, busca sem resultado e erro com
 * Tentar novamente.
 *
 * Carregada sob demanda pela rota `/tasks/archived` em `app.routes.ts`.
 *
 * @example
 * ```html
 * <a routerLink="/tasks/archived">{{ 'nav.archived' | transloco }}</a>
 * ```
 */
@Component({
  selector: 'app-task-archived',
  imports: [
    ArchivedTable,
    Button,
    EmptyState,
    Icon,
    MobileAppBar,
    Pagination,
    RouterLink,
    SearchField,
    Skeleton,
    TranslocoPipe,
  ],
  providers: [ArchivedTasksStore],
  template: `
    <app-mobile-app-bar [title]="'tasks.archived.title' | transloco" />
    <main class="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-6 pb-12 sm:px-8 sm:pt-10 lg:px-12">
      <header class="flex flex-col gap-1.5 max-sm:sr-only">
        <h1 class="text-display tracking-[-0.02em]">{{ 'tasks.archived.title' | transloco }}</h1>
        <p class="text-ink-muted">{{ 'tasks.archived.subtitle' | transloco }}</p>
      </header>

      <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        <app-search-field
          class="max-w-120 flex-[1_1_280px]"
          [label]="'tasks.archived.search' | transloco"
          [placeholder]="'tasks.archived.search' | transloco"
          [maxLength]="searchMaxLength"
          [value]="search()"
          (valueChange)="onSearch($event)"
        />
        <span class="inline-flex items-center gap-2 text-support text-ink-muted">
          <app-icon name="lock" [size]="14" />{{ 'tasks.archived.readOnly' | transloco }}
        </span>
      </div>

      <section [attr.aria-busy]="store.state() === 'loading'">
        @switch (store.state()) {
          @case ('loading') {
            <div
              class="overflow-hidden rounded-card border border-line bg-surface"
              role="status"
              [attr.aria-label]="'tasks.list.loading' | transloco"
            >
              <div class="h-11 bg-[#FAFAFB]"></div>
              @for (row of skeletonRows; track row) {
                <div
                  class="flex items-center justify-between gap-4 border-t border-line-soft px-5 py-4"
                  data-testid="skeleton-row"
                >
                  <div class="flex flex-1 flex-col gap-2">
                    <app-skeleton width="50%" />
                    <app-skeleton width="30%" height="8px" tone="soft" />
                  </div>
                  <app-skeleton width="90px" height="28px" />
                </div>
              }
            </div>
          }
          @case ('error') {
            <app-empty-state
              role="alert"
              icon="alert"
              tone="danger"
              [title]="'tasks.archived.loadErrorTitle' | transloco"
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
          @case ('empty') {
            <app-empty-state
              icon="archive"
              [title]="'tasks.archived.emptyTitle' | transloco"
              [description]="'tasks.archived.emptyText' | transloco"
            >
              <a appButton emptyStateAction variant="secondary" routerLink="/tasks">
                <app-icon name="list" />{{ 'tasks.archived.seeTasks' | transloco }}
              </a>
            </app-empty-state>
          }
          @case ('noResults') {
            <app-empty-state
              icon="search"
              [title]="'tasks.archived.noResultsTitle' | transloco"
              [description]="
                'tasks.archived.noResultsText' | transloco: { search: store.filters().search }
              "
            >
              <button
                appButton
                emptyStateAction
                variant="secondary"
                type="button"
                (click)="store.search('')"
              >
                {{ 'tasks.archived.clearSearch' | transloco }}
              </button>
            </app-empty-state>
          }
          @case ('success') {
            @if (store.page(); as page) {
              <div
                class="overflow-hidden rounded-card border border-line bg-surface max-sm:overflow-visible max-sm:border-0 max-sm:bg-transparent"
              >
                <app-archived-table [tasks]="page.items" />
                <div
                  class="flex min-h-14 flex-wrap items-center justify-between gap-3 border-t border-line-soft px-5 py-3 max-sm:border-0 max-sm:px-0"
                >
                  <span class="text-support text-ink-muted" data-testid="showing">
                    @if (page.totalPages > 1) {
                      {{ 'tasks.list.showing' | transloco: range() }}
                    } @else {
                      {{ 'tasks.archived.count' | transloco: { count: page.totalCount } }}
                    }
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
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskArchived {
  private readonly searches = new Subject<string>();

  protected readonly store = inject(ArchivedTasksStore);
  protected readonly searchMaxLength = SEARCH_MAX_LENGTH;
  protected readonly skeletonRows = [1, 2, 3];
  protected readonly search = linkedSignal(() => this.store.filters().search);
  protected readonly range = computed(() => pageRange(this.store.page()));

  constructor() {
    this.searches
      .pipe(debounceTime(SEARCH_DEBOUNCE_MS), takeUntilDestroyed())
      .subscribe((search) => {
        if (search.trim() !== this.store.filters().search) this.store.search(search);
      });
  }

  protected onSearch(value: string): void {
    this.search.set(value);
    this.searches.next(value);
  }
}
