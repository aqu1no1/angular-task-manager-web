import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Barra cinza que ocupa o lugar de um texto enquanto os dados carregam.
 *
 * Pulsa devagar e fica parada para quem prefere movimento reduzido. É
 * escondida de leitores de tela: o container que agrupa as barras é quem
 * marca `aria-busy="true"` e anuncia o carregamento.
 *
 * @example
 * ```html
 * <div aria-busy="true" class="flex flex-col gap-2.5">
 *   <app-skeleton width="60%" />
 *   <app-skeleton width="40%" height="8px" tone="soft" />
 * </div>
 * ```
 */
@Component({
  selector: 'app-skeleton',
  host: {
    'aria-hidden': 'true',
    class: 'block animate-pulse rounded-md motion-reduce:animate-none',
    '[class.bg-disabled]': "tone() === 'default'",
    '[class.bg-skeleton-soft]': "tone() === 'soft'",
    '[style.width]': 'width()',
    '[style.height]': 'height()',
  },
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Skeleton {
  /** Largura em qualquer unidade CSS. @default '100%' */
  readonly width = input('100%');
  /** Altura em qualquer unidade CSS. @default '10px' */
  readonly height = input('10px');
  /** `soft` é o cinza mais claro, usado na linha secundária. @default 'default' */
  readonly tone = input<'default' | 'soft'>('default');
}
