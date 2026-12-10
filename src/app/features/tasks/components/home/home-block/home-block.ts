import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Params, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { BlockState } from '@features/tasks/data-access/home.store';
import { Button } from '@shared/ui/button/button';
import { Icon } from '@shared/ui/icon/icon';
import { IconName } from '@shared/ui/icon/icon-name';
import { Skeleton } from '@shared/ui/skeleton/skeleton';

let nextId = 0;

/**
 * Cartão de lista da Início, com título, link para a lista completa e os
 * estados do bloco.
 *
 * Cada bloco carrega e falha sozinho: o erro aparece dentro dele, com Tentar
 * novamente, sem derrubar o resto da página. O conteúdo projetado só aparece
 * no estado `success`.
 *
 * @example
 * ```html
 * <app-home-block [title]="'tasks.home.upcoming' | transloco" icon="calendar" [state]="state()" [emptyText]="..." [linkLabel]="..." (retry)="reload()">
 *   <a [routerLink]="['/tasks', task.id]">{{ task.title }}</a>
 * </app-home-block>
 * ```
 */
@Component({
  selector: 'app-home-block',
  imports: [Button, Icon, RouterLink, Skeleton, TranslocoPipe],
  host: { class: 'block min-w-0' },
  template: `
    <section
      class="h-full overflow-hidden rounded-card border border-line bg-surface"
      [attr.aria-labelledby]="id"
      [attr.aria-busy]="state() === 'loading'"
    >
      <header
        class="flex items-center justify-between gap-2 border-b border-line-soft px-5 py-4 text-support"
      >
        <h2 [id]="id" class="inline-flex items-center gap-2 text-section">
          <app-icon [name]="icon()" [class.text-warning]="icon() === 'alert'" />{{ title() }}
        </h2>
        <a
          class="rounded-sm font-medium whitespace-nowrap text-accent hover:text-accent-strong"
          routerLink="/tasks"
          [queryParams]="linkParams()"
          >{{ linkLabel() }}</a
        >
      </header>
      @switch (state()) {
        @case ('loading') {
          <div class="flex flex-col gap-5 p-5" data-testid="block-loading">
            @for (row of [1, 2, 3]; track row) {
              <div class="flex flex-col gap-2">
                <app-skeleton width="60%" />
                <app-skeleton width="35%" height="8px" tone="soft" />
              </div>
            }
          </div>
        }
        @case ('error') {
          <div
            class="flex flex-wrap items-center justify-between gap-3 p-5 text-support text-ink-muted"
            role="alert"
          >
            {{ 'tasks.home.blockError' | transloco }}
            <button appButton type="button" variant="secondary" size="sm" (click)="retry.emit()">
              {{ 'common.actions.retry' | transloco }}
            </button>
          </div>
        }
        @case ('empty') {
          <p class="p-5 text-support text-ink-muted" data-testid="block-empty">{{ emptyText() }}</p>
        }
        @case ('success') {
          <div class="divide-y divide-line-soft"><ng-content /></div>
        }
      }
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeBlock {
  /** Título do bloco, já traduzido. */
  readonly title = input.required<string>();
  /** Ícone antes do título; `alert` aparece em laranja. */
  readonly icon = input.required<IconName>();
  /** Estado da consulta que alimenta o bloco. */
  readonly state = input.required<BlockState>();
  /** Texto quando não há tarefas, já traduzido. */
  readonly emptyText = input.required<string>();
  /** Texto do link para a lista, já traduzido. */
  readonly linkLabel = input.required<string>();
  /** Filtros da lista aberta pelo link. @default {} */
  readonly linkParams = input<Params>({});
  /** Clique em Tentar novamente. */
  readonly retry = output<void>();

  protected readonly id = `home-block-${nextId++}`;
}
