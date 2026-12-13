import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  computed,
  contentChildren,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

import { Button } from '@shared/ui/button/button';
import { Icon } from '@shared/ui/icon/icon';
import { IconName } from '@shared/ui/icon/icon-name';
import { moveMenuFocus } from './menu-keys';

const GAP = 8;

let nextId = 0;

/**
 * Menu suspenso aberto por um botão só com ícone, como o "Mais ações" das
 * linhas da lista.
 *
 * As opções são `<button appMenuItem>` projetados, separados por
 * `<app-menu-separator />`. Ao abrir, o foco vai para a primeira opção (ou a
 * última, com seta para cima); setas, `Home` e `End` navegam, e `Esc`, `Tab`,
 * clicar numa opção ou clicar fora fecham o menu. Ao fechar pelo teclado ou
 * por uma opção, o foco volta ao botão.
 *
 * O painel é posicionado em relação à janela, para não ser cortado por tabelas
 * com rolagem, e abre para cima quando não cabe abaixo do botão. Ao rolar ou
 * redimensionar a janela, ele acompanha o botão.
 *
 * @example
 * ```html
 * <app-menu [label]="'common.actions.moreActions' | transloco">
 *   <button appMenuItem (click)="edit(task)"><app-icon name="edit" />{{ 'common.actions.edit' | transloco }}</button>
 *   <app-menu-separator />
 *   <button appMenuItem tone="danger" (click)="remove(task)"><app-icon name="trash" />{{ 'common.actions.delete' | transloco }}</button>
 * </app-menu>
 * ```
 */
@Component({
  selector: 'app-menu',
  imports: [Button, Icon],
  host: {
    class: 'relative inline-flex',
    '(document:click)': 'onDocumentClick($event)',
  },
  template: `
    <button
      #trigger
      appButton
      type="button"
      variant="ghost"
      size="icon"
      [disabled]="disabled()"
      [class.bg-fill]="open()"
      [class.text-ink]="open()"
      aria-haspopup="menu"
      [attr.aria-expanded]="open()"
      [attr.aria-controls]="id"
      [attr.aria-label]="label()"
      (click)="toggle()"
      (keydown.arrowDown)="openFromKeyboard($event, 'first')"
      (keydown.arrowUp)="openFromKeyboard($event, 'last')"
    >
      <app-icon [name]="icon()" />
    </button>
    @if (open()) {
      <div
        #panel
        [id]="id"
        role="menu"
        [attr.aria-label]="label()"
        class="fixed z-30 flex w-55 flex-col gap-0.5 rounded-xl border border-line bg-surface p-1.5 text-left shadow-menu"
        (keydown)="onKeydown($event)"
      >
        <ng-content />
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Menu {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly trigger = viewChild.required('trigger', { read: ElementRef<HTMLButtonElement> });
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly items = contentChildren(MenuItem, { descendants: true });

  /** Nome acessível do botão e do menu, já traduzido. */
  readonly label = input.required<string>();
  /** Ícone do botão que abre o menu. @default 'more' */
  readonly icon = input<IconName>('more');
  /** Desabilita o botão que abre o menu. @default false */
  readonly disabled = input(false);

  protected readonly id = `menu-${nextId++}`;
  protected readonly open = signal(false);
  private readonly elements = computed(() => this.items().map((item) => item.element));
  private readonly view = this.host.nativeElement.ownerDocument.defaultView;
  private readonly follow = () => this.place();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stopWatching());
  }

  protected toggle(): void {
    if (this.open()) {
      this.close();
    } else {
      this.show('first');
    }
  }

  protected openFromKeyboard(event: Event, at: 'first' | 'last'): void {
    event.preventDefault();
    this.show(at);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (moveMenuFocus(event, this.elements())) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.close();
    } else if (event.key === 'Tab') {
      this.close(false);
    }
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) {
      this.close(false);
    }
  }

  close(restoreFocus = true): void {
    if (!this.open()) return;
    this.open.set(false);
    this.stopWatching();
    if (restoreFocus) this.trigger().nativeElement.focus();
  }

  private show(at: 'first' | 'last'): void {
    this.open.set(true);
    this.cdr.detectChanges();
    this.place();
    const elements = this.elements();
    (at === 'first' ? elements[0] : elements.at(-1))?.focus({ preventScroll: true });
    this.view?.addEventListener('scroll', this.follow, { capture: true, passive: true });
    this.view?.addEventListener('resize', this.follow);
  }

  private place(): void {
    const panel = this.panel()?.nativeElement;
    if (!panel || !this.view) return;
    const button = this.trigger().nativeElement.getBoundingClientRect();
    const { width, height } = panel.getBoundingClientRect();
    const below = button.bottom + GAP;
    const above = button.top - GAP - height;
    const fitsBelow = below + height <= this.view.innerHeight;
    panel.style.top = `${fitsBelow || above < 0 ? below : above}px`;
    panel.style.left = `${Math.max(GAP, button.right - width)}px`;
  }

  private stopWatching(): void {
    this.view?.removeEventListener('scroll', this.follow, { capture: true });
    this.view?.removeEventListener('resize', this.follow);
  }
}

const ITEM_TONES = {
  default: 'text-ink',
  danger: 'text-danger',
} as const;

@Directive({
  selector: 'button[appMenuItem]',
  host: {
    type: 'button',
    role: 'menuitem',
    tabindex: '-1',
    '[class]': 'classes()',
    '(click)': 'menu.close()',
  },
})
export class MenuItem {
  protected readonly menu = inject(Menu);
  readonly element = inject<ElementRef<HTMLButtonElement>>(ElementRef).nativeElement;

  readonly tone = input<keyof typeof ITEM_TONES>('default');

  protected readonly classes = computed(
    () =>
      `flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-sm px-2.5 text-left hover:bg-fill focus:bg-fill ${ITEM_TONES[this.tone()]}`,
  );
}

/**
 * Linha fina entre grupos de opções de um `app-menu`.
 *
 * Separa as ações comuns das destrutivas, como no menu "Mais ações".
 *
 * @example
 * ```html
 * <app-menu-separator />
 * ```
 */
@Component({
  selector: 'app-menu-separator',
  host: { role: 'separator', class: 'my-1 block h-px bg-line-soft' },
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuSeparator {}
