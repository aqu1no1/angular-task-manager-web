import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Viewport } from '@core/viewport/viewport';
import { TaskSummaryStore } from '@features/tasks/data-access/task-summary.store';
import { NavDrawer } from '@layout/sidebar/nav-drawer/nav-drawer';
import { NavRail } from '@layout/sidebar/nav-rail/nav-rail';
import { NavSheet } from '@layout/sidebar/nav-sheet/nav-sheet';
import { ToastRegion } from '@shared/ui/toast/toast-region';

/**
 * Layout da aplicação: navegação, página da rota e a região onde os toasts
 * aparecem.
 *
 * A navegação muda com a largura: a partir de 1024 px é o menu lateral, que
 * ocupa 72 px no fluxo e abre por cima do conteúdo; entre 640 e 1023 px é o
 * trilho só com ícones; abaixo de 640 px some da lateral, e cada página mostra
 * a barra superior com o botão que abre o painel. A região de toasts fica fixa
 * embaixo e é anunciada por leitores de tela. Os contadores vêm do resumo da
 * API e ficam escondidos enquanto ele não chega.
 *
 * @example
 * ```html
 * <app-shell />
 * ```
 */
@Component({
  selector: 'app-shell',
  imports: [NavDrawer, NavRail, NavSheet, RouterOutlet, ToastRegion],
  host: { class: 'flex min-h-dvh bg-canvas text-ink' },
  template: `
    @if (viewport.desktop()) {
      <app-nav-drawer
        [tasksCount]="summary()?.total ?? null"
        [archivedCount]="summary()?.archived ?? null"
      />
    } @else if (!viewport.phone()) {
      <app-nav-rail />
    }
    <div class="min-w-0 flex-1">
      <router-outlet />
    </div>
    @if (viewport.phone()) {
      <app-nav-sheet
        [tasksCount]="summary()?.total ?? null"
        [archivedCount]="summary()?.archived ?? null"
      />
    }
    <app-toast-region />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShell {
  protected readonly viewport = inject(Viewport);
  protected readonly summary = inject(TaskSummaryStore).summary;
}
