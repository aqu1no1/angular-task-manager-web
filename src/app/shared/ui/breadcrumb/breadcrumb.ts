import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

export interface BreadcrumbLink {
  label: string;
  link: string;
}

/**
 * Trilha de navegação acima do título, como "Tarefas / Nova tarefa".
 *
 * As páginas anteriores são links; a atual é só texto, marcada com
 * `aria-current="page"`.
 *
 * @example
 * ```html
 * <app-breadcrumb [parents]="[{ label: 'nav.tasks' | transloco, link: '/tasks' }]" [current]="'tasks.new.title' | transloco" />
 * ```
 */
@Component({
  selector: 'app-breadcrumb',
  imports: [RouterLink, TranslocoPipe],
  host: { class: 'block' },
  template: `
    <nav [attr.aria-label]="'nav.breadcrumb' | transloco">
      <ol class="flex flex-wrap items-center gap-2 text-support text-ink-3">
        @for (parent of parents(); track parent.link) {
          <li class="flex items-center gap-2">
            <a class="rounded-sm text-ink-muted hover:text-ink" [routerLink]="parent.link">{{
              parent.label
            }}</a>
            <span aria-hidden="true">/</span>
          </li>
        }
        <li class="text-ink" aria-current="page">{{ current() }}</li>
      </ol>
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Breadcrumb {
  /** Páginas acima da atual, da mais alta para a mais próxima, já traduzidas. */
  readonly parents = input.required<readonly BreadcrumbLink[]>();
  /** Nome da página atual, já traduzido. */
  readonly current = input.required<string>();
}
