import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

import { ApiError } from '@core/http/api-error';
import { PriorityIndicator } from '@features/tasks/components/priority-indicator/priority-indicator';
import { TASK_PRIORITIES, Task } from '@features/tasks/models/task';
import { CreateTaskRequest } from '@features/tasks/models/task-requests';
import { PHONE_BOTTOM_BAR, PHONE_BOTTOM_BAR_SPACE } from '@layout/bottom-bar/bottom-bar';
import { Alert } from '@shared/ui/alert/alert';
import { Button } from '@shared/ui/button/button';
import { DateTimeField } from '@shared/ui/date-time-field/date-time-field';
import { Segmented, SegmentedOption } from '@shared/ui/segmented/segmented';
import { TextField } from '@shared/ui/text-field/text-field';
import { Textarea } from '@shared/ui/textarea/textarea';
import {
  DESCRIPTION_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  TaskFormField,
  createTaskForm,
  errorKey,
  toFormValue,
  toRequest,
} from './task-form-model';

/**
 * Formulário de tarefa, usado na criação e na edição.
 *
 * Valida título e descrição com as mesmas regras da API, mostrando o erro ao
 * sair do campo ou ao enviar, e leva o foco ao primeiro campo inválido. O
 * formulário não chama a API: emite `submitted` e recebe de volta `saving` e
 * `problem`. Um 400 marca os campos recusados; em qualquer erro, o que foi
 * digitado continua na tela. `hasChanges()` diz se algo mudou em relação ao
 * início, para quem precisa confirmar antes de sair.
 *
 * Abaixo de 640 px, Cancelar e Salvar ficam fixos no rodapé da tela.
 *
 * @example
 * ```html
 * <app-task-form
 *   [submitLabel]="'tasks.new.submit' | transloco"
 *   [saving]="save.saving()"
 *   [problem]="save.problem()"
 *   (submitted)="create($event)"
 *   (cancelled)="leave()"
 * />
 * ```
 */
@Component({
  selector: 'app-task-form',
  imports: [
    Alert,
    Button,
    DateTimeField,
    PriorityIndicator,
    ReactiveFormsModule,
    Segmented,
    TextField,
    Textarea,
    TranslocoPipe,
  ],
  host: { class: 'block' },
  template: `
    <form class="flex flex-col" novalidate [formGroup]="form" (ngSubmit)="submit()">
      <div class="flex flex-col gap-6 p-6 max-sm:px-4" [class]="bottomBarSpace">
        @if (problem(); as error) {
          <app-alert [problem]="error" [title]="'tasks.form.saveFailedTitle' | transloco" />
        }
        <app-text-field
          formControlName="title"
          [label]="'tasks.form.title' | transloco"
          [required]="true"
          [max]="titleMax"
          [error]="errors().title"
        />
        <app-textarea
          formControlName="description"
          [label]="'tasks.form.description' | transloco"
          [placeholder]="'tasks.form.descriptionPlaceholder' | transloco"
          [max]="descriptionMax"
          [error]="errors().description"
        />
        <app-segmented
          formControlName="priority"
          [label]="'tasks.form.priority' | transloco"
          [required]="true"
          [options]="priorities()"
          [error]="errors().priority"
        >
          <ng-template let-option>
            <app-priority-indicator [priority]="option.value" />
          </ng-template>
        </app-segmented>
        <app-date-time-field
          class="sm:max-w-80"
          formControlName="dueDate"
          [label]="'tasks.form.dueDate' | transloco"
          [error]="errors().dueDate"
        />
      </div>
      <div
        class="flex flex-wrap justify-end gap-2 rounded-b-card border-t border-line-soft bg-[#FAFAFB] px-6 py-4"
        [class]="bottomBar"
      >
        <button appButton type="button" variant="secondary" (click)="cancelled.emit()">
          {{ 'common.actions.cancel' | transloco }}
        </button>
        <button appButton type="submit" class="max-sm:flex-1" [loading]="saving()">
          {{ saving() ? ('common.saving' | transloco) : submitLabel() }}
        </button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskForm {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly transloco = inject(TranslocoService);
  private readonly translation = toSignal(this.transloco.selectTranslation());

  /** Tarefa a editar; `null` começa vazio, com prioridade média. @default null */
  readonly task = input<Task | null>(null);
  /** Texto do botão de enviar, já traduzido. */
  readonly submitLabel = input.required<string>();
  /** Mostra o carregamento e bloqueia um segundo envio. @default false */
  readonly saving = input(false);
  /** Erro devolvido pela API ao salvar. @default null */
  readonly problem = input<ApiError | null>(null);
  /** Dados válidos, com o prazo em UTC. */
  readonly submitted = output<CreateTaskRequest>();
  /** Clique em Cancelar. */
  readonly cancelled = output<void>();

  protected readonly form = createTaskForm();
  protected readonly bottomBar = PHONE_BOTTOM_BAR;
  protected readonly bottomBarSpace = PHONE_BOTTOM_BAR_SPACE;
  protected readonly titleMax = TITLE_MAX_LENGTH;
  protected readonly descriptionMax = DESCRIPTION_MAX_LENGTH;
  private readonly events = toSignal(this.form.events);

  protected readonly priorities = computed<SegmentedOption[]>(() => {
    this.translation();
    return TASK_PRIORITIES.map((priority) => ({
      value: priority,
      label: this.transloco.translate(`tasks.priority.${priority}`),
    }));
  });

  protected readonly errors = computed<Record<TaskFormField, string>>(
    () => {
      this.events();
      this.translation();
      return {
        title: this.errorOf('title'),
        description: this.errorOf('description'),
        priority: this.errorOf('priority'),
        dueDate: this.errorOf('dueDate'),
      };
    },
    { equal: () => false },
  );

  constructor() {
    effect(() => {
      const task = this.task();
      untracked(() => this.form.reset(toFormValue(task)));
    });

    effect(() => {
      const problem = this.problem();
      if (problem) untracked(() => this.showFieldErrors(problem));
    });
  }

  hasChanges(): boolean {
    const initial = toFormValue(this.task());
    const current = this.form.getRawValue();
    return (Object.keys(initial) as TaskFormField[]).some(
      (field) => initial[field] !== current[field],
    );
  }

  protected submit(): void {
    if (this.saving()) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.focusFirstInvalid();
      return;
    }
    this.submitted.emit(toRequest(this.form));
  }

  private errorOf(field: TaskFormField): string {
    const control = this.form.controls[field];
    const key = control.touched ? errorKey(field, control.errors) : '';
    return key ? this.transloco.translate(key) : '';
  }

  private showFieldErrors(problem: ApiError): void {
    const rejected = Object.keys(problem.fieldErrors).filter(
      (field): field is TaskFormField => field in this.form.controls,
    );
    if (rejected.length === 0) return;
    for (const field of rejected) {
      this.form.controls[field].markAsTouched();
      this.form.controls[field].setErrors({ server: true });
    }
    this.focusFirstInvalid();
  }

  private focusFirstInvalid(): void {
    afterNextRender(
      () => this.host.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      { injector: this.injector },
    );
  }
}
