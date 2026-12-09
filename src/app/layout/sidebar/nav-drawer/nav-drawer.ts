import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { filter, map } from 'rxjs';

import { APP_NAME } from '@core/i18n/translated-title-strategy';
import { Icon } from '@shared/ui/icon/icon';
import { IconName } from '@shared/ui/icon/icon-name';
import { LanguageSwitcher } from '@shared/ui/language-switcher/language-switcher';

type Section = 'home' | 'tasks' | 'archived';

interface NavItem {
  section: Section;
  link: string;
  icon: IconName;
  label: string;
}

const ITEMS: readonly NavItem[] = [
  { section: 'home', link: '/', icon: 'home', label: 'nav.home' },
  { section: 'tasks', link: '/tasks', icon: 'list', label: 'nav.tasks' },
  { section: 'archived', link: '/tasks/archived', icon: 'archive', label: 'nav.archived' },
];

function sectionOf(url: string): Section | null {
  const path = url.split(/[?#]/)[0];
  if (path === '/') return 'home';
  if (path === '/tasks/archived' || path.startsWith('/tasks/archived/')) return 'archived';
  if (path === '/tasks' || path.startsWith('/tasks/')) return 'tasks';
  return null;
}

/**
 * Menu lateral da aplicação, com a marca, a navegação, o botão Nova tarefa e
 * o seletor de idioma.
 *
 * Fica recolhido em 72 px, mostrando só os ícones, e abre para 248 px sobre o
 * conteúdo ao passar o mouse ou quando algo dentro dele recebe foco pelo
 * teclado; sem animação para quem prefere movimento reduzido. O item da seção
 * atual recebe `aria-current="page"`: Tarefas cobre a lista, a criação e o
 * detalhe, e Arquivadas tem item próprio. Os contadores só aparecem quando
 * informados.
 *
 * @example
 * ```html
 * <app-nav-drawer [tasksCount]="summary()?.total ?? null" [archivedCount]="summary()?.archived ?? null" />
 * ```
 */
@Component({
  selector: 'app-nav-drawer',
  imports: [Icon, LanguageSwitcher, RouterLink, TranslocoPipe],
  host: { class: 'relative z-20 block w-18 flex-none' },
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

      <nav class="flex flex-col gap-1" [attr.aria-label]="'nav.main' | transloco">
        @for (item of items; track item.section) {
          <a
            [routerLink]="item.link"
            class="flex h-10 items-center gap-3 rounded-field px-3 font-medium"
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
  private readonly router = inject(Router);

  /** Total de tarefas ativas, mostrado ao lado de Tarefas; `null` esconde o contador. @default null */
  readonly tasksCount = input<number | null>(null);
  /** Total de arquivadas, mostrado ao lado de Arquivadas; `null` esconde o contador. @default null */
  readonly archivedCount = input<number | null>(null);

  protected readonly appName = APP_NAME;
  protected readonly items = ITEMS;

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  protected readonly active = computed(() => sectionOf(this.url()));

  protected countOf(section: Section): string | null {
    const count =
      section === 'tasks'
        ? this.tasksCount()
        : section === 'archived'
          ? this.archivedCount()
          : null;
    return count === null ? null : String(count);
  }
}
