import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { TaskSummaryStore } from '@features/tasks/data-access/task-summary.store';
import { NavDrawer } from '@layout/sidebar/nav-drawer/nav-drawer';
import { ToastRegion } from '@shared/ui/toast/toast-region';

/**
 * Layout da aplicação: menu lateral à esquerda, página da rota ao lado e a
 * região onde os toasts aparecem.
 *
 * O menu ocupa sempre 72 px no fluxo e abre por cima do conteúdo, então a
 * página não se move quando ele expande. A região de toasts fica fixa no canto
 * inferior direito e é anunciada por leitores de tela. Os contadores do menu
 * vêm do resumo da API e ficam escondidos enquanto ele não chega.
 *
 * @example
 * ```html
 * <app-shell />
 * ```
 */
@Component({
  selector: 'app-shell',
  imports: [NavDrawer, RouterOutlet, ToastRegion],
  host: { class: 'flex min-h-dvh bg-canvas text-ink' },
  template: `
    <app-nav-drawer
      [tasksCount]="summary()?.total ?? null"
      [archivedCount]="summary()?.archived ?? null"
    />
    <div class="min-w-0 flex-1">
      <router-outlet />
    </div>
    <app-toast-region />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShell {
  protected readonly summary = inject(TaskSummaryStore).summary;
}
