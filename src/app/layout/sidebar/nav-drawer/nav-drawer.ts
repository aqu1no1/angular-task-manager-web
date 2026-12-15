import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { APP_NAME } from '@core/i18n/translated-title-strategy';
import { NavLinks } from '@layout/sidebar/nav-links/nav-links';
import { Icon } from '@shared/ui/icon/icon';
import { LanguageSwitcher } from '@shared/ui/language-switcher/language-switcher';

/**
 * Menu lateral do desktop, com a marca, a navegação, o botão Nova tarefa e o
 * seletor de idioma.
 *
 * Fica recolhido em 72 px, mostrando só os ícones, e abre para 248 px sobre o
 * conteúdo ao passar o mouse ou quando algo dentro dele recebe foco pelo
 * teclado; sem animação para quem prefere movimento reduzido. Continua na tela
 * quando a página rola. Abaixo de 1024 px, o `app-nav-rail` e o `app-nav-sheet`
 * tomam o lugar dele.
 *
 * @example
 * ```html
 * <app-nav-drawer [tasksCount]="summary()?.total ?? null" [archivedCount]="summary()?.archived ?? null" />
 * ```
 */
@Component({
  selector: 'app-nav-drawer',
  imports: [Icon, LanguageSwitcher, NavLinks, RouterLink, TranslocoPipe],
  host: { class: 'sticky top-0 z-20 block h-dvh w-18 flex-none' },
  template: `
    <aside
      data-drawer
      class="absolute inset-y-0 left-0 flex w-18 flex-col gap-6 overflow-hidden border-r border-line bg-surface px-4 py-5"
      [attr.aria-label]="'nav.menu' | transloco"
    >
      <div class="flex h-10 items-center gap-3 px-1.5">
        <img src="favicon.svg" alt="" width="28" height="28" class="size-7 shrink-0" />
        <span data-drawer-label class="text-body font-semibold">{{ appName }}</span>
      </div>

      <app-nav-links [tasksCount]="tasksCount()" [archivedCount]="archivedCount()" />

      <div class="mt-auto flex flex-col gap-1">
        <a
          routerLink="/tasks/new"
          class="flex h-10 items-center gap-3 rounded-field bg-accent px-3 font-medium text-white hover:bg-accent-strong"
        >
          <app-icon name="plus" [strokeWidth]="2" />
          <span data-drawer-label>{{ 'nav.newTask' | transloco }}</span>
        </a>
        <app-language-switcher />
      </div>
    </aside>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavDrawer {
  /** Total de tarefas ativas, mostrado ao lado de Tarefas; `null` esconde o contador. @default null */
  readonly tasksCount = input<number | null>(null);
  /** Total de arquivadas, mostrado ao lado de Arquivadas; `null` esconde o contador. @default null */
  readonly archivedCount = input<number | null>(null);

  protected readonly appName = APP_NAME;
}
