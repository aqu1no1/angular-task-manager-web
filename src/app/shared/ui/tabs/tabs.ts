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
 * ativa tem o sublinhado na cor de destaque. Abaixo de 1024 px, as abas viram
 * chips, com a selecionada preenchida, e a faixa rola na horizontal sem
 * arrastar a página.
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
    class:
      'flex gap-1 overflow-x-auto lg:border-b lg:border-line max-lg:-mx-1 max-lg:gap-2 max-lg:px-1 max-lg:[scrollbar-width:none]',
    '(keydown)': 'onKeydown($event)',
  },
  template: `
    @for (tab of tabs(); track tab.value) {
      <button
        #tab
        type="button"
        role="tab"
        class="inline-flex shrink-0 cursor-pointer items-center gap-2 font-medium whitespace-nowrap lg:-mb-px lg:h-10 lg:border-b-2 lg:px-3 max-lg:h-11 max-lg:rounded-full max-lg:border max-lg:px-3.5 max-lg:text-support"
        [class]="tab.value === selected() ? selectedClass : idleClass"
        [attr.aria-selected]="tab.value === selected()"
        [attr.aria-controls]="controls() || null"
        [tabIndex]="tab.value === selected() ? 0 : -1"
        (click)="select(tab.value)"
      >
        {{ tab.label }}
        @if (tab.count !== undefined && tab.count !== null) {
          <span
            class="font-mono text-caption"
            [class]="tab.value === selected() ? 'text-ink-3 max-lg:text-white/70' : 'text-ink-3'"
            >{{ tab.count }}</span
          >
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

  protected readonly selectedClass =
    'lg:border-accent text-ink max-lg:border-ink max-lg:bg-ink max-lg:text-white';
  protected readonly idleClass =
    'lg:border-transparent text-ink-muted hover:text-ink max-lg:border-line-strong max-lg:bg-surface max-lg:text-ink-2';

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
