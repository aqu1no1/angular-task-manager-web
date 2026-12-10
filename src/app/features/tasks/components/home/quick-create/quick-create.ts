import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

import { apiErrorMessageKey } from '@core/http/api-error';
import { ToastService } from '@core/notifications/toast.service';
import { titleErrorKey } from '@features/tasks/components/task-form/task-form-model';
import { TaskApi } from '@features/tasks/data-access/task-api';
import { TaskSave } from '@features/tasks/data-access/task-save';
import { TaskPriority } from '@features/tasks/models/task';
import { Button } from '@shared/ui/button/button';
import { Icon } from '@shared/ui/icon/icon';
import { Select, SelectOption } from '@shared/ui/select/select';

const PRIORITIES: readonly TaskPriority[] = ['Medium', 'High', 'Low'];

/**
 * Criação rápida da Início: só o título e a prioridade, sem sair da página.
 *
 * Valida o título com a mesma regra do formulário completo. Depois que a API
 * confirma, limpa o campo, mantém o foco nele para a próxima tarefa e mostra o
 * toast com Abrir. Se falhar, o texto digitado continua no campo.
 *
 * @example
 * ```html
 * <app-quick-create (created)="store.reloadLists()" />
 * ```
 */
@Component({
  selector: 'app-quick-create',
  imports: [Button, Icon, Select, TranslocoPipe],
  providers: [TaskSave],
  host: { class: 'block' },
  template: `
    <form
      class="flex flex-wrap items-center gap-2 rounded-card border border-line bg-surface p-2"
      novalidate
      [attr.aria-label]="'tasks.home.quickCreate.label' | transloco"
      (submit)="submit($event)"
    >
      <label class="relative flex flex-[1_1_280px] items-center">
        <span class="sr-only">{{ 'tasks.home.quickCreate.placeholder' | transloco }}</span>
        <app-icon name="plus" class="pointer-events-none absolute left-3 text-ink-3" />
        <input
          #field
          type="text"
          autocomplete="off"
          class="h-10 w-full rounded-sm bg-transparent pr-3 pl-9 placeholder:text-ink-3"
          [placeholder]="'tasks.home.quickCreate.placeholder' | transloco"
          [value]="title()"
          [attr.aria-invalid]="errorKey() ? true : null"
          [attr.aria-describedby]="errorKey() ? 'quick-create-error' : null"
          (input)="onInput($any($event.target).value)"
        />
      </label>
      <app-select
        [label]="'tasks.form.priority' | transloco"
        [options]="priorities()"
        [value]="priority()"
        (valueChange)="priority.set($any($event))"
      />
      <button appButton type="submit" variant="dark" [loading]="save.saving()">
        {{ 'tasks.home.quickCreate.submit' | transloco }}
      </button>
    </form>
    @if (errorKey(); as key) {
      <p
        id="quick-create-error"
        role="alert"
        class="mt-2 flex items-center gap-1.5 text-support text-danger"
      >
        <app-icon name="alert" [size]="14" />{{ key | transloco }}
      </p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuickCreate {
  private readonly api = inject(TaskApi);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly translation = toSignal(this.transloco.selectTranslation());
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  private readonly submitted = signal(false);

  /** Emite depois que a API confirma a criação. */
  readonly created = output<void>();

  protected readonly save = inject(TaskSave);
  protected readonly title = signal('');
  protected readonly priority = signal<TaskPriority>('Medium');

  protected readonly priorities = computed<SelectOption[]>(() => {
    this.translation();
    return PRIORITIES.map((priority) => ({
      value: priority,
      label: this.transloco.translate(`tasks.priority.${priority}`),
    }));
  });

  protected readonly errorKey = computed(() => {
    if (!this.submitted()) return '';
    const problem = this.save.problem();
    if (!problem) return titleErrorKey(this.title());
    return problem.fieldErrors['title'] ? 'validation.title.length' : apiErrorMessageKey(problem);
  });

  protected onInput(title: string): void {
    this.title.set(title);
    this.submitted.set(false);
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (this.save.saving()) return;
    this.submitted.set(true);
    if (titleErrorKey(this.title())) {
      this.field().nativeElement.focus();
      return;
    }

    const request = {
      title: this.title().trim(),
      description: null,
      priority: this.priority(),
      dueDate: null,
    };
    this.save.run(this.api.create(request), (task) => {
      this.onInput('');
      this.field().nativeElement.focus();
      this.toasts.success(this.transloco.translate('tasks.toasts.created'), {
        label: this.transloco.translate('common.actions.open'),
        run: () => void this.router.navigate(['/tasks', task.id]),
      });
      this.created.emit();
    });
  }
}
