import { AbstractControl, FormControl, FormGroup, ValidationErrors } from '@angular/forms';

import { Task, TaskPriority } from '@features/tasks/models/task';
import { CreateTaskRequest } from '@features/tasks/models/task-requests';

export const TITLE_MIN_LENGTH = 3;
export const TITLE_MAX_LENGTH = 100;
export const DESCRIPTION_MAX_LENGTH = 2000;

export type TaskFormField = 'title' | 'description' | 'priority' | 'dueDate';

export type TaskFormGroup = FormGroup<{
  title: FormControl<string>;
  description: FormControl<string>;
  priority: FormControl<TaskPriority>;
  dueDate: FormControl<string | null>;
}>;

function titleErrors(title: string): ValidationErrors | null {
  const length = title.trim().length;
  if (length === 0) return { required: true };
  return length < TITLE_MIN_LENGTH || length > TITLE_MAX_LENGTH ? { length: true } : null;
}

export function titleValidator(control: AbstractControl<string>): ValidationErrors | null {
  return titleErrors(control.value);
}

export function titleErrorKey(title: string): string {
  return errorKey('title', titleErrors(title));
}

export function descriptionValidator(control: AbstractControl<string>): ValidationErrors | null {
  return control.value.trim().length > DESCRIPTION_MAX_LENGTH ? { length: true } : null;
}

export function createTaskForm(): TaskFormGroup {
  return new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: titleValidator }),
    description: new FormControl('', { nonNullable: true, validators: descriptionValidator }),
    priority: new FormControl<TaskPriority>('Medium', { nonNullable: true }),
    dueDate: new FormControl<string | null>(null),
  });
}

export function toFormValue(task: Task | null) {
  return {
    title: task?.title ?? '',
    description: task?.description ?? '',
    priority: task?.priority ?? ('Medium' as TaskPriority),
    dueDate: task?.dueDate ?? null,
  };
}

export function toRequest(form: TaskFormGroup): CreateTaskRequest {
  const { title, description, priority, dueDate } = form.getRawValue();
  return { title: title.trim(), description: description.trim() || null, priority, dueDate };
}

export function errorKey(field: TaskFormField, errors: ValidationErrors | null): string {
  if (!errors) return '';
  switch (field) {
    case 'title':
      return errors['required'] ? 'validation.title.required' : 'validation.title.length';
    case 'description':
      return 'validation.description.length';
    case 'priority':
      return 'validation.priority.required';
    case 'dueDate':
      return errors['incomplete'] ? 'validation.dueDate.incomplete' : 'validation.dueDate.invalid';
  }
}
