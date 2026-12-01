import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { Icon } from '@shared/ui/icon/icon';
import { IconName } from '@shared/ui/icon/icon-name';

/**
 * Bloco com ícone, título, texto de apoio e uma ação opcional, usado quando
 * não há o que mostrar: lista vazia, busca sem resultado, erro ao carregar e 404.
 *
 * Os textos chegam já traduzidos. A ação é projetada com o atributo
 * `emptyStateAction` e só aparece quando quem usa a informa. O tom `danger`
 * pinta o ícone de vermelho para os estados de erro.
 *
 * @example
 * ```html
 * <app-empty-state
 *   icon="list"
 *   [title]="'tasks.home.emptyTitle' | transloco"
 *   [description]="'tasks.home.emptyText' | transloco"
 * >
 *   <a appButton emptyStateAction routerLink="/tasks/new">{{ 'nav.newTask' | transloco }}</a>
 * </app-empty-state>
 * ```
 */
@Component({
  selector: 'app-empty-state',
  imports: [Icon],
  host: {
    class:
      'flex flex-col items-center gap-3 rounded-xl border border-dashed border-line-dashed bg-surface p-7 text-center',
  },
  template: `
    <span
      class="inline-flex size-10 items-center justify-center rounded-field"
      [class]="tone() === 'danger' ? 'bg-danger-soft text-danger' : 'bg-fill text-ink-2'"
    >
      <app-icon [name]="icon()" [size]="18" />
    </span>
    <div class="flex flex-col gap-1">
      <h2 class="text-section">{{ title() }}</h2>
      @if (description()) {
        <p class="text-support text-ink-muted">{{ description() }}</p>
      }
    </div>
    <ng-content select="[emptyStateAction]" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyState {
  /** Título curto do estado, já traduzido. */
  readonly title = input.required<string>();
  /** Texto de apoio, já traduzido; omitido quando vazio. @default '' */
  readonly description = input('');
  /** Ícone dentro do quadrado. @default 'list' */
  readonly icon = input<IconName>('list');
  /** `danger` para estados de erro. @default 'neutral' */
  readonly tone = input<'neutral' | 'danger'>('neutral');
}
