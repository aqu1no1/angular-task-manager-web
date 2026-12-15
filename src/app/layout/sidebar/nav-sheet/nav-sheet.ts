import { ChangeDetectionStrategy, Component, DestroyRef, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { filter } from 'rxjs';

import { APP_NAME } from '@core/i18n/translated-title-strategy';
import { NavLinks } from '@layout/sidebar/nav-links/nav-links';
import { Button } from '@shared/ui/button/button';
import { Icon } from '@shared/ui/icon/icon';
import { LanguageSwitcher } from '@shared/ui/language-switcher/language-switcher';
import { FocusTrap } from '@shared/ui/modal/focus-trap';
import { NavSheetState } from './nav-sheet-state';

/**
 * Painel de navegação do celular, aberto pelo botão de menu da barra superior.
 *
 * Desliza sobre o conteúdo, com o fundo escurecido, e prende o foco enquanto
 * está aberto. Fecha ao navegar, com `Esc`, no X ou ao tocar no fundo, e
 * devolve o foco ao botão. O estado fica no `NavSheetState`, porque quem abre é
 * a barra de cada página.
 *
 * @example
 * ```html
 * <app-nav-sheet [tasksCount]="summary()?.total ?? null" [archivedCount]="summary()?.archived ?? null" />
 * ```
 */
@Component({
  selector: 'app-nav-sheet',
  imports: [Button, FocusTrap, Icon, LanguageSwitcher, NavLinks, RouterLink, TranslocoPipe],
  template: `
    @if (state.open()) {
      <div
        class="fixed inset-0 z-40 bg-ink/36"
        data-testid="nav-sheet-backdrop"
        (click)="onBackdrop($event)"
      >
        <div
          appFocusTrap
          data-sheet
          role="dialog"
          aria-modal="true"
          class="flex h-full w-70 max-w-[85%] flex-col gap-6 overflow-y-auto bg-surface px-4 py-5 shadow-drawer outline-none"
          [attr.aria-label]="'nav.menu' | transloco"
          (keydown.escape)="close()"
        >
          <div class="flex items-center gap-3 pl-1.5">
            <img src="favicon.svg" alt="" width="28" height="28" class="size-7 shrink-0" />
            <span class="flex-1 text-body font-semibold">{{ appName }}</span>
            <button
              appButton
              type="button"
              variant="ghost"
              size="icon"
              [attr.aria-label]="'common.actions.close' | transloco"
              (click)="close()"
            >
              <app-icon name="close" />
            </button>
          </div>
          <app-nav-links [tasksCount]="tasksCount()" [archivedCount]="archivedCount()" />
          <div class="mt-auto flex flex-col gap-2">
            <app-language-switcher />
            <a appButton routerLink="/tasks/new">
              <app-icon name="plus" [strokeWidth]="2" />{{ 'nav.newTask' | transloco }}
            </a>
          </div>
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavSheet {
  protected readonly state = inject(NavSheetState);

  /** Total de tarefas ativas; `null` esconde o contador. @default null */
  readonly tasksCount = input<number | null>(null);
  /** Total de arquivadas; `null` esconde o contador. @default null */
  readonly archivedCount = input<number | null>(null);

  protected readonly appName = APP_NAME;

  constructor() {
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.close());
    inject(DestroyRef).onDestroy(() => this.close());
  }

  protected close(): void {
    this.state.open.set(false);
  }

  protected onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.close();
  }
}
