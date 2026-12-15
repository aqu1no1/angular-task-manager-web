import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'dark' | 'danger' | 'danger-solid';
export type ButtonSize = 'md' | 'sm' | 'icon';

const BASE =
  'inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap transition-colors select-none';

const SIZES: Record<ButtonSize, string> = {
  md: 'h-10 px-4 rounded-field text-body max-sm:h-11',
  sm: 'h-8 px-3 rounded-sm text-support max-sm:h-11',
  icon: 'size-8 rounded-sm max-sm:size-11',
};

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-white enabled:hover:bg-accent-strong',
  secondary: 'border border-line-strong bg-surface text-ink enabled:hover:bg-fill',
  ghost: 'text-ink-2 enabled:hover:bg-fill',
  dark: 'bg-ink text-white enabled:hover:bg-ink-2',
  danger: 'border border-danger-line bg-surface text-danger enabled:hover:bg-danger-soft',
  'danger-solid': 'bg-danger text-white enabled:hover:bg-danger-strong',
};

const DISABLED = 'cursor-not-allowed border-transparent bg-disabled text-ink-3';

/**
 * Botão do design, aplicado como atributo em um `<button>` ou `<a>` nativo.
 *
 * Mantém a semântica e o teclado do elemento nativo e só cuida da aparência.
 * Com `loading`, mostra o spinner antes do texto, marca `aria-busy` e fica
 * desabilitado, para que um segundo clique não envie a ação de novo. Com
 * `disabled`, usa o cinza do design; o tamanho `icon` serve para botões só
 * com ícone, que precisam de `aria-label`.
 *
 * @example
 * ```html
 * <button appButton type="submit" [loading]="saving()">
 *   {{ (saving() ? 'common.saving' : 'common.actions.save') | transloco }}
 * </button>
 * <button appButton variant="secondary" size="sm" (click)="start(task)">Iniciar</button>
 * <button appButton variant="ghost" size="icon" [attr.aria-label]="'common.actions.moreActions' | transloco">
 *   <app-icon name="more" />
 * </button>
 * ```
 */
@Component({
  selector: 'button[appButton], a[appButton]',
  host: {
    '[class]': 'classes()',
    '[attr.disabled]': 'loading() || disabled() ? "" : null',
    '[attr.aria-busy]': 'loading() || null',
  },
  template: `
    @if (loading()) {
      <svg
        class="size-4 animate-spin motion-reduce:animate-none"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.25"
        stroke-linecap="round"
        aria-hidden="true"
        data-testid="button-spinner"
      >
        <path d="M21 12a9 9 0 1 1-6.2-8.6" />
      </svg>
    }
    <ng-content />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Button {
  /** Estilo do botão; `danger` tem borda e `danger-solid` é preenchido. @default 'primary' */
  readonly variant = input<ButtonVariant>('primary');
  /** `md` (40 px), `sm` (32 px, linhas da tabela) ou `icon` (32 × 32); no celular, todos têm 44 px. @default 'md' */
  readonly size = input<ButtonSize>('md');
  /** Mostra o spinner, marca `aria-busy` e bloqueia novos cliques. @default false */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Desabilita o botão com o visual cinza do design. @default false */
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly classes = computed(() => {
    const state = this.loading()
      ? `${VARIANTS[this.variant()]} cursor-wait opacity-85`
      : this.disabled()
        ? DISABLED
        : `${VARIANTS[this.variant()]} cursor-pointer`;
    return `${BASE} ${SIZES[this.size()]} ${state}`;
  });
}
