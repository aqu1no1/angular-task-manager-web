import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  model,
  viewChildren,
} from '@angular/core';

export interface TabOption {
  value: string;
  label: string;
  count?: number | null;
}

/**
 * Abas horizontais com contador opcional, usadas para filtrar a lista por status.
 *
 * Segue o padrão de abas do WAI-ARIA: só a aba selecionada entra na ordem do
 * `Tab`, e as setas, `Home` e `End` movem o foco e já selecionam a aba. A aba
 * ativa tem o sublinhado na cor de destaque. Em telas estreitas a barra rola
 * na horizontal.
 *
 * @example
 * ```html
 * <app-tabs
 *   [tabs]="statusTabs()"
 *   [selected]="filters().status ?? 'all'"
 *   [label]="'tasks.list.tabsLabel' | transloco"
 *   controls="task-table"
 *   (selectedChange)="onStatus($event)"
 * />
 * ```
 */
@Component({
  selector: 'app-tabs',
  host: {
    role: 'tablist',
    '[attr.aria-label]': 'label()',
    class: 'flex gap-1 overflow-x-auto border-b border-line',
    '(keydown)': 'onKeydown($event)',
  },
  template: `
    @for (tab of tabs(); track tab.value) {
      <button
        #tab
        type="button"
        role="tab"
        class="-mb-px inline-flex h-10 cursor-pointer items-center gap-2 border-b-2 px-3 font-medium whitespace-nowrap"
        [class]="
          tab.value === selected()
            ? 'border-accent text-ink'
            : 'border-transparent text-ink-muted hover:text-ink'
        "
        [attr.aria-selected]="tab.value === selected()"
        [attr.aria-controls]="controls() || null"
        [tabIndex]="tab.value === selected() ? 0 : -1"
        (click)="select(tab.value)"
      >
        {{ tab.label }}
        @if (tab.count !== undefined && tab.count !== null) {
          <span class="font-mono text-caption text-ink-3">{{ tab.count }}</span>
        }
      </button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Tabs {
  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('tab');

  /** Abas na ordem em que aparecem, com textos já traduzidos. */
  readonly tabs = input.required<readonly TabOption[]>();
  /** Valor da aba selecionada; muda ao clicar ou pelo teclado. */
  readonly selected = model.required<string>();
  /** Nome acessível do grupo de abas, já traduzido. */
  readonly label = input.required<string>();
  /** Id do conteúdo que as abas controlam. @default '' */
  readonly controls = input('');

  protected select(value: string): void {
    this.selected.set(value);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const tabs = this.tabs();
    const index = tabs.findIndex((tab) => tab.value === this.selected());
    const target: Record<string, number> = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    const next = target[event.key];
    if (next === undefined) return;

    event.preventDefault();
    this.select(tabs[next].value);
    this.buttons()[next]?.nativeElement.focus();
  }
}
