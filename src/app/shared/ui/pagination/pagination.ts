import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { Icon } from '@shared/ui/icon/icon';

type PageSlot = number | 'gap';

export function pageSlots(page: number, total: number): PageSlot[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const start = Math.max(2, Math.min(page - 1, total - 4));
  const end = Math.min(total - 1, Math.max(page + 1, 5));
  const middle = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  return [
    1,
    ...(start > 2 ? (['gap'] as const) : []),
    ...middle,
    ...(end < total - 1 ? (['gap'] as const) : []),
    total,
  ];
}

/**
 * Navegação entre páginas com anterior, próxima e os números das páginas.
 *
 * Com muitas páginas, mostra a primeira, a última e as vizinhas da atual,
 * com reticências no meio. A página atual é marcada com `aria-current`, e as
 * setas ficam desabilitadas nas pontas. Some quando há uma página só.
 *
 * @example
 * ```html
 * <app-pagination [page]="page.page" [totalPages]="page.totalPages" (pageChange)="store.goToPage($event)" />
 * ```
 */
@Component({
  selector: 'app-pagination',
  imports: [Icon, TranslocoPipe],
  template: `
    @if (totalPages() > 1) {
      <nav
        class="flex items-center gap-1"
        [attr.aria-label]="'common.pagination.label' | transloco"
      >
        <button
          type="button"
          class="inline-flex size-8 items-center justify-center rounded-sm border border-line bg-surface text-ink enabled:cursor-pointer enabled:hover:bg-fill disabled:cursor-not-allowed disabled:text-[#A1A1AA]"
          [disabled]="page() <= 1"
          [attr.aria-label]="'common.pagination.previous' | transloco"
          (click)="go(page() - 1)"
        >
          <app-icon name="chevron-left" />
        </button>
        @for (slot of slots(); track $index) {
          @if (slot === 'gap') {
            <span class="min-w-8 text-center font-mono text-support text-ink-3" aria-hidden="true"
              >…</span
            >
          } @else {
            <button
              type="button"
              class="h-8 min-w-8 cursor-pointer rounded-sm px-1 font-mono text-support"
              [class]="
                slot === page() ? 'bg-ink font-medium text-white' : 'text-ink-2 hover:bg-fill'
              "
              [attr.aria-current]="slot === page() ? 'page' : null"
              [attr.aria-label]="'common.pagination.page' | transloco: { page: slot }"
              (click)="go(slot)"
            >
              {{ slot }}
            </button>
          }
        }
        <button
          type="button"
          class="inline-flex size-8 items-center justify-center rounded-sm border border-line bg-surface text-ink enabled:cursor-pointer enabled:hover:bg-fill disabled:cursor-not-allowed disabled:text-[#A1A1AA]"
          [disabled]="page() >= totalPages()"
          [attr.aria-label]="'common.pagination.next' | transloco"
          (click)="go(page() + 1)"
        >
          <app-icon name="chevron-right" />
        </button>
      </nav>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Pagination {
  /** Página atual, a partir de 1. */
  readonly page = model.required<number>();
  /** Total de páginas vindo da API. */
  readonly totalPages = input.required<number>();

  protected readonly slots = computed(() => pageSlots(this.page(), this.totalPages()));

  protected go(page: number): void {
    if (page < 1 || page > this.totalPages() || page === this.page()) return;
    this.page.set(page);
  }
}
