import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { Viewport } from '@core/viewport/viewport';
import { NavSheetState } from '@layout/sidebar/nav-sheet/nav-sheet-state';
import { Button } from '@shared/ui/button/button';
import { Icon } from '@shared/ui/icon/icon';
import { IconName } from '@shared/ui/icon/icon-name';

type Leading = 'menu' | 'back' | 'close';

const LEADING: Record<Leading, { icon: IconName; label: string }> = {
  menu: { icon: 'menu', label: 'nav.openMenu' },
  back: { icon: 'arrow-left', label: 'common.actions.back' },
  close: { icon: 'close', label: 'common.actions.close' },
};

/**
 * Barra superior do celular, abaixo de 640 px, com um botão à esquerda e o
 * nome da tela.
 *
 * O botão abre o painel de navegação (`menu`) ou emite `leave` para voltar
 * (`back`) ou fechar (`close`). Ações da tela, como a busca ou "Mais ações",
 * são projetadas à direita. O nome é decorativo: o `h1` continua na página.
 * Em telas maiores, não existe no DOM.
 *
 * @example
 * ```html
 * <app-mobile-app-bar [title]="'tasks.new.title' | transloco" leading="close" (leave)="cancel()" />
 * ```
 */
@Component({
  selector: 'app-mobile-app-bar',
  imports: [Button, Icon, TranslocoPipe],
  host: { class: 'sticky top-0 z-20 block sm:hidden' },
  template: `
    @if (viewport.phone()) {
      <div class="flex h-14 items-center gap-1 border-b border-line bg-surface px-2">
        <button
          appButton
          type="button"
          variant="ghost"
          size="icon"
          [attr.aria-label]="views[leading()].label | transloco"
          [attr.aria-haspopup]="leading() === 'menu' ? 'dialog' : null"
          (click)="onLeading()"
        >
          <app-icon [name]="views[leading()].icon" [size]="18" />
        </button>
        <span class="min-w-0 flex-1 truncate text-section" aria-hidden="true">{{ title() }}</span>
        <ng-content />
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MobileAppBar {
  private readonly sheet = inject(NavSheetState);
  protected readonly viewport = inject(Viewport);

  /** Nome da tela, já traduzido. */
  readonly title = input.required<string>();
  /** Botão da esquerda. @default 'menu' */
  readonly leading = input<Leading>('menu');
  /** Clique em voltar ou fechar. */
  readonly leave = output<void>();

  protected readonly views = LEADING;

  protected onLeading(): void {
    if (this.leading() === 'menu') this.sheet.open.set(true);
    else this.leave.emit();
  }
}
