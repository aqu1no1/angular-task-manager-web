import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { TaskCommand, TaskMenuOption, menuGroups } from '@features/tasks/domain/task-rules';
import { Task } from '@features/tasks/models/task';
import { Icon } from '@shared/ui/icon/icon';
import { IconName } from '@shared/ui/icon/icon-name';
import { Menu, MenuItem, MenuSeparator } from '@shared/ui/menu/menu';

interface OptionView {
  icon: IconName;
  label: string;
  key?: string;
  hint?: string;
  danger?: boolean;
}

const OPTIONS: Record<TaskMenuOption, OptionView> = {
  complete: { icon: 'check', label: 'tasks.actions.complete' },
  edit: { icon: 'edit', label: 'common.actions.edit', key: 'e', hint: 'E' },
  open: { icon: 'list', label: 'common.actions.open', hint: '↵' },
  cancel: { icon: 'close', label: 'tasks.actions.cancel', danger: true },
  delete: {
    icon: 'trash',
    label: 'common.actions.delete',
    key: 'delete',
    hint: 'Del',
    danger: true,
  },
};

/**
 * Menu "Mais ações" de uma tarefa, com as opções que o status permite.
 *
 * As opções vêm de `menuGroups`, em `task-rules.ts`: pendente tem Concluir,
 * Editar, Cancelar e Excluir; em andamento perde o Concluir, que já é a ação
 * rápida; concluída e cancelada só têm Abrir e Excluir. Abrir e Editar navegam
 * para o detalhe; as demais saem em `command`. Com o menu aberto, `E` edita e
 * `Del` exclui.
 *
 * @example
 * ```html
 * <app-task-row-menu [task]="task" (command)="commands.request($event, task)" />
 * ```
 */
@Component({
  selector: 'app-task-row-menu',
  imports: [Icon, Menu, MenuItem, MenuSeparator, TranslocoPipe],
  host: { class: 'inline-flex', '(keydown)': 'onKeydown($event)' },
  template: `
    <app-menu
      [label]="'tasks.list.moreActionsFor' | transloco: { title: task().title }"
      [disabled]="disabled()"
    >
      @for (group of groups(); track $index) {
        @if ($index > 0) {
          <app-menu-separator />
        }
        @for (option of group; track option) {
          <button
            appMenuItem
            [tone]="views[option].danger ? 'danger' : 'default'"
            (click)="choose(option)"
          >
            <app-icon [name]="views[option].icon" />
            <span class="flex-1">{{ views[option].label | transloco }}</span>
            @if (views[option].hint; as hint) {
              <span class="font-mono text-[11px] text-ink-3" aria-hidden="true">{{ hint }}</span>
            }
          </button>
        }
      }
    </app-menu>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskRowMenu {
  private readonly router = inject(Router);
  private readonly menu = viewChild.required(Menu);

  /** Tarefa a que as ações se aplicam. */
  readonly task = input.required<Task>();
  /** Bloqueia o menu enquanto uma ação da tarefa espera a API. @default false */
  readonly disabled = input(false);
  /** Ação escolhida, ainda sem confirmação. */
  readonly command = output<TaskCommand>();

  protected readonly views = OPTIONS;
  protected readonly groups = computed(() => menuGroups(this.task()));

  protected choose(option: TaskMenuOption): void {
    if (option === 'open' || option === 'edit') {
      void this.router.navigate(['/tasks', this.task().id], {
        queryParams: option === 'edit' ? { edit: true } : {},
      });
      return;
    }
    this.command.emit(option);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if ((event.target as HTMLElement).getAttribute('role') !== 'menuitem') return;
    const option = this.groups()
      .flat()
      .find((item) => OPTIONS[item].key === event.key.toLowerCase());
    if (!option) return;
    event.preventDefault();
    this.menu().close();
    this.choose(option);
  }
}
