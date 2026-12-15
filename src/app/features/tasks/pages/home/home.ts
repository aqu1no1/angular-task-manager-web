import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { LanguageService } from '@core/i18n/language.service';
import { greetingAt } from '@core/time/greeting';
import { TimeProvider } from '@core/time/time-provider';
import { AttentionList } from '@features/tasks/components/home/attention-list/attention-list';
import { LastCompleted } from '@features/tasks/components/home/last-completed/last-completed';
import { QuickCreate } from '@features/tasks/components/home/quick-create/quick-create';
import { StatusOverview } from '@features/tasks/components/home/status-overview/status-overview';
import { SummaryCards } from '@features/tasks/components/home/summary-cards/summary-cards';
import { UpcomingList } from '@features/tasks/components/home/upcoming-list/upcoming-list';
import { HomeStore } from '@features/tasks/data-access/home.store';
import { PHONE_BOTTOM_BAR, PHONE_BOTTOM_BAR_SPACE } from '@layout/bottom-bar/bottom-bar';
import { MobileAppBar } from '@layout/header/mobile-app-bar/mobile-app-bar';
import { Button } from '@shared/ui/button/button';
import { EmptyState } from '@shared/ui/empty-state/empty-state';
import { Icon } from '@shared/ui/icon/icon';
import { Skeleton } from '@shared/ui/skeleton/skeleton';

/**
 * Página inicial: saudação, criação rápida, resumo das tarefas, atrasadas,
 * próximos prazos e a última concluída.
 *
 * A saudação segue o horário local e a data, o idioma ativo. O resumo e cada
 * lista são consultas separadas, com o próprio carregando, vazio e erro, então
 * a falha de uma não esconde as outras. Sem nenhuma tarefa, a página vira um
 * convite para criar a primeira.
 *
 * Carregada sob demanda pela rota `/` em `app.routes.ts`.
 *
 * @example
 * ```html
 * <a routerLink="/">{{ 'nav.home' | transloco }}</a>
 * ```
 */
@Component({
  selector: 'app-home',
  imports: [
    AttentionList,
    Button,
    EmptyState,
    Icon,
    MobileAppBar,
    LastCompleted,
    QuickCreate,
    RouterLink,
    Skeleton,
    StatusOverview,
    SummaryCards,
    TranslocoPipe,
    UpcomingList,
  ],
  providers: [HomeStore],
  template: `
    <app-mobile-app-bar [title]="'nav.home' | transloco" />
    <main
      class="mx-auto flex max-w-6xl flex-col gap-7 px-4 pt-6 pb-12 sm:px-8 sm:pt-10 lg:px-12"
      [class]="store.summaryState() === 'empty' ? '' : bottomBarSpace"
    >
      <header class="flex flex-wrap items-end justify-between gap-4">
        <div class="flex flex-col gap-1.5">
          <span class="text-support text-ink-3 first-letter:uppercase" data-testid="today">{{
            today()
          }}</span>
          <h1 class="text-display tracking-[-0.02em]">
            {{ 'tasks.home.greeting.' + greeting | transloco }}
            {{
              (store.summaryState() === 'empty' ? 'tasks.home.start' : 'tasks.home.subtitle')
                | transloco
            }}
          </h1>
        </div>
        @if (store.summaryState() !== 'empty') {
          <div [class]="bottomBar">
            <a appButton class="max-sm:flex-1" routerLink="/tasks/new">
              <app-icon name="plus" [strokeWidth]="2" />{{ 'nav.newTask' | transloco }}
            </a>
          </div>
        }
      </header>

      @if (store.summaryState() === 'empty') {
        <app-empty-state
          icon="plus"
          [title]="'tasks.home.emptyTitle' | transloco"
          [description]="'tasks.home.emptyText' | transloco"
        >
          <a appButton emptyStateAction routerLink="/tasks/new">
            <app-icon name="plus" [strokeWidth]="2" />{{ 'nav.newTask' | transloco }}
          </a>
        </app-empty-state>
      } @else {
        <app-quick-create (created)="store.reloadLists()" />

        @if (store.summary(); as summary) {
          <app-summary-cards [summary]="summary" />
          <app-status-overview [summary]="summary" />
        } @else if (store.summaryState() === 'error') {
          <app-empty-state
            role="alert"
            icon="alert"
            tone="danger"
            [title]="'tasks.home.summaryErrorTitle' | transloco"
            [description]="'tasks.list.loadErrorText' | transloco"
          >
            <button
              appButton
              emptyStateAction
              variant="secondary"
              type="button"
              (click)="store.reloadSummary()"
            >
              <app-icon name="retry" />{{ 'common.actions.retry' | transloco }}
            </button>
          </app-empty-state>
        } @else {
          <div
            class="grid grid-cols-2 gap-3 lg:grid-cols-4"
            role="status"
            [attr.aria-label]="'tasks.home.loading' | transloco"
            data-testid="summary-loading"
          >
            @for (card of [1, 2, 3, 4]; track card) {
              <div class="flex flex-col gap-4 rounded-card border border-line bg-surface p-5">
                <app-skeleton width="50%" />
                <app-skeleton width="30%" height="28px" />
              </div>
            }
          </div>
        }

        <div class="grid gap-6 lg:grid-cols-2">
          <app-attention-list [data]="store.attention" [now]="now" />
          <app-upcoming-list [data]="store.upcoming" [now]="now" />
        </div>
        <app-last-completed [data]="store.lastCompleted" />
      }
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  private readonly language = inject(LanguageService);
  protected readonly store = inject(HomeStore);
  protected readonly bottomBar = PHONE_BOTTOM_BAR;
  protected readonly bottomBarSpace = PHONE_BOTTOM_BAR_SPACE;

  protected readonly now = inject(TimeProvider).now();
  protected readonly greeting = greetingAt(this.now);
  protected readonly today = computed(() =>
    new Intl.DateTimeFormat(this.language.current(), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(this.now),
  );
}
