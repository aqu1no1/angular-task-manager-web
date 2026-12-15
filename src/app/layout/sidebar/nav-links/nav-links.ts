import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { NAV_ITEMS, NavSection, injectActiveSection } from '@layout/sidebar/nav-items';
import { Icon } from '@shared/ui/icon/icon';

/**
 * Links de navegação com ícone, nome e contador, comuns ao menu lateral, ao
 * trilho do tablet e ao painel do celular.
 *
 * O item da seção atual recebe `aria-current="page"`: Tarefas cobre a lista, a
 * criação e o detalhe, e Arquivadas tem item próprio. Os contadores só aparecem
 * quando informados. Quem decide se os nomes ficam visíveis é o menu em volta.
 *
 * @example
 * ```html
 * <app-nav-links [tasksCount]="32" [archivedCount]="6" />
 * ```
 */
@Component({
  selector: 'app-nav-links',
  imports: [Icon, RouterLink, TranslocoPipe],
  host: { class: 'block' },
  template: `
    <nav class="flex flex-col gap-1" [attr.aria-label]="'nav.main' | transloco">
      @for (item of items; track item.section) {
        <a
          [routerLink]="item.link"
          class="flex h-10 items-center gap-3 rounded-field px-3 font-medium max-lg:h-11"
          [class]="
            active() === item.section
              ? 'bg-fill text-ink'
              : 'text-ink-2 hover:bg-fill hover:text-ink'
          "
          [attr.aria-current]="active() === item.section ? 'page' : null"
        >
          <app-icon [name]="item.icon" />
          <span data-drawer-label class="flex-1">{{ item.label | transloco }}</span>
          @if (countOf(item.section); as count) {
            <span data-drawer-label class="font-mono text-caption text-ink-3">{{ count }}</span>
          }
        </a>
      }
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavLinks {
  /** Total de tarefas ativas; `null` esconde o contador. @default null */
  readonly tasksCount = input<number | null>(null);
  /** Total de arquivadas; `null` esconde o contador. @default null */
  readonly archivedCount = input<number | null>(null);

  protected readonly items = NAV_ITEMS;
  protected readonly active = injectActiveSection();

  protected countOf(section: NavSection): string | null {
    if (section === 'home') return null;
    const count = section === 'tasks' ? this.tasksCount() : this.archivedCount();
    return count === null ? null : String(count);
  }
}
