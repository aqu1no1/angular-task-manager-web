import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { NavLinks } from '@layout/sidebar/nav-links/nav-links';
import { Icon } from '@shared/ui/icon/icon';
import { LanguageSwitcher } from '@shared/ui/language-switcher/language-switcher';

/**
 * Trilho de navegação do tablet, entre 640 e 1023 px.
 *
 * Tem os mesmos itens do `app-nav-drawer`, mas fica sempre recolhido em 72 px,
 * só com ícones, porque no toque não há como passar o mouse. Os nomes continuam
 * disponíveis para leitores de tela.
 *
 * @example
 * ```html
 * <app-nav-rail />
 * ```
 */
@Component({
  selector: 'app-nav-rail',
  imports: [Icon, LanguageSwitcher, NavLinks, RouterLink, TranslocoPipe],
  host: { class: 'sticky top-0 z-20 block h-dvh w-18 flex-none' },
  template: `
    <aside
      data-rail
      class="flex h-full flex-col gap-6 border-r border-line bg-surface px-3.5 py-5"
      [attr.aria-label]="'nav.menu' | transloco"
    >
      <img src="favicon.svg" alt="" width="28" height="28" class="mx-auto size-7 shrink-0" />
      <app-nav-links />
      <div class="mt-auto flex flex-col gap-1">
        <a
          routerLink="/tasks/new"
          class="flex h-11 items-center justify-center rounded-field bg-accent text-white hover:bg-accent-strong"
          [attr.aria-label]="'nav.newTask' | transloco"
        >
          <app-icon name="plus" [strokeWidth]="2" />
        </a>
        <app-language-switcher />
      </div>
    </aside>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavRail {}
