import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { LanguageService } from '@core/i18n/language.service';
import { LANGUAGE_OPTIONS, Language } from '@core/i18n/languages';
import { Icon } from '@shared/ui/icon/icon';

/**
 * Seletor de idioma do rodapé do menu lateral, com bandeira, nome e código.
 *
 * O botão abre um menu acima dele com os três idiomas, cada um pelo nome no
 * próprio idioma. Setas, `Home` e `End` movem o foco entre as opções; `Esc`,
 * `Tab` ou um clique fora fecham o menu e devolvem o foco ao botão. Escolher
 * um idioma troca os textos na hora e salva a escolha pelo `LanguageService`.
 *
 * @example
 * ```html
 * <app-language-switcher />
 * ```
 */
@Component({
  selector: 'app-language-switcher',
  imports: [Icon, TranslocoPipe],
  host: {
    class: 'relative block',
    '(document:click)': 'onDocumentClick($event)',
  },
  template: `
    <button
      #trigger
      type="button"
      class="flex h-10 w-full cursor-pointer items-center gap-3 rounded-field px-3 text-left font-medium text-ink-2 hover:bg-fill"
      [class.bg-fill]="open()"
      aria-haspopup="menu"
      [attr.aria-expanded]="open()"
      aria-controls="language-menu"
      [attr.aria-label]="'nav.languageCurrent' | transloco: { name: (currentName() | transloco) }"
      (click)="toggle()"
      (keydown.arrowDown)="openMenu($event)"
      (keydown.arrowUp)="openMenu($event)"
    >
      <app-icon name="globe" />
      <span data-drawer-label class="flex-1">{{ current().flag }} {{ current().name }}</span>
      <span data-drawer-label class="font-mono text-[11px] text-ink-3">{{ current().label }}</span>
    </button>

    @if (open()) {
      <div
        id="language-menu"
        role="menu"
        class="absolute bottom-full left-0 z-30 mb-2 flex w-full flex-col gap-0.5 rounded-xl border border-line bg-surface p-1.5 shadow-menu"
        [attr.aria-label]="'nav.language' | transloco"
        (keydown)="onMenuKeydown($event)"
      >
        @for (option of options; track option.code) {
          <button
            #item
            type="button"
            role="menuitemradio"
            class="flex h-9 cursor-pointer items-center gap-2.5 rounded-sm px-2.5 text-left text-ink hover:bg-fill focus-visible:bg-fill"
            [attr.aria-checked]="option.code === language.current()"
            tabindex="-1"
            (click)="choose(option.code)"
          >
            @if (option.code === language.current()) {
              <app-icon name="check" />
            } @else {
              <span class="w-4" aria-hidden="true"></span>
            }
            {{ option.flag }} {{ 'language.' + option.code | transloco }}
          </button>
        }
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageSwitcher {
  protected readonly language = inject(LanguageService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly items = viewChildren<ElementRef<HTMLButtonElement>>('item');

  protected readonly options = LANGUAGE_OPTIONS;
  protected readonly open = signal(false);
  protected readonly current = computed(
    () => this.options.find((option) => option.code === this.language.current()) ?? this.options[0],
  );
  protected readonly currentName = computed(() => `language.${this.current().code}`);

  protected toggle(): void {
    if (this.open()) {
      this.close();
      return;
    }
    this.show();
  }

  protected openMenu(event: Event): void {
    event.preventDefault();
    this.show();
  }

  protected choose(lang: Language): void {
    this.language.change(lang);
    this.close();
  }

  protected onMenuKeydown(event: KeyboardEvent): void {
    const items = this.items().map((item) => item.nativeElement);
    const index = items.indexOf(event.target as HTMLButtonElement);

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        items[(index + 1) % items.length]?.focus();
        break;
      case 'ArrowUp':
        event.preventDefault();
        items[(index - 1 + items.length) % items.length]?.focus();
        break;
      case 'Home':
        event.preventDefault();
        items[0]?.focus();
        break;
      case 'End':
        event.preventDefault();
        items[items.length - 1]?.focus();
        break;
      case 'Escape':
        event.preventDefault();
        this.close();
        break;
      case 'Tab':
        this.close(false);
        break;
    }
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) {
      this.close(false);
    }
  }

  private show(): void {
    this.open.set(true);
    this.cdr.detectChanges();
    const items = this.items().map((item) => item.nativeElement);
    const checked = items.find((item) => item.getAttribute('aria-checked') === 'true');
    (checked ?? items[0])?.focus();
  }

  private close(restoreFocus = true): void {
    this.open.set(false);
    if (restoreFocus) this.trigger().nativeElement.focus();
  }
}
