import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type BadgeTone = 'neutral' | 'info' | 'success' | 'muted' | 'warning' | 'danger' | 'accent';

const TONES: Record<BadgeTone, string> = {
  neutral: 'bg-pending-soft text-pending',
  info: 'bg-progress-soft text-progress',
  success: 'bg-done-soft text-done',
  muted: 'bg-cancelled-soft text-cancelled',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  accent: 'bg-accent-soft text-accent',
};

/**
 * Pílula de 24 px que serve de base para os badges de status e de prioridade.
 *
 * Só define forma e cor; o texto e o ícone vêm por projeção. A cor nunca deve
 * ser a única informação: quem usa sempre projeta um texto, e um ícone ou
 * marcador quando o design pede.
 *
 * @example
 * ```html
 * <app-badge tone="success">
 *   <app-icon name="check" [size]="12" [strokeWidth]="2.5" />
 *   {{ 'tasks.status.Completed' | transloco }}
 * </app-badge>
 * ```
 */
@Component({
  selector: 'app-badge',
  host: { '[class]': 'classes()' },
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Badge {
  /** Cor do badge, ligada ao significado: `info` em andamento, `success` concluída, `warning` atrasada. @default 'neutral' */
  readonly tone = input<BadgeTone>('neutral');

  protected readonly classes = computed(
    () =>
      `inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-caption font-medium whitespace-nowrap ${TONES[this.tone()]}`,
  );
}
