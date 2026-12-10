import { Task, TaskStatus } from '@features/tasks/models/task';

export type TaskAction = 'start' | 'complete' | 'archive' | 'unarchive';

export type TaskCommand = TaskAction | 'cancel' | 'delete';
export type TaskMenuOption = 'complete' | 'cancel' | 'delete' | 'edit' | 'open';

export const TRANSITIONS: Readonly<Record<TaskStatus, readonly TaskStatus[]>> = {
  Pending: ['InProgress', 'Completed', 'Cancelled'],
  InProgress: ['Completed', 'Cancelled'],
  Completed: [],
  Cancelled: [],
};

type TaskState = Pick<Task, 'status' | 'isArchived'>;

export function allowedTransitions(task: TaskState): readonly TaskStatus[] {
  return task.isArchived ? [] : TRANSITIONS[task.status];
}

export function canTransition(task: TaskState, to: TaskStatus): boolean {
  return allowedTransitions(task).includes(to);
}

export function canEdit(task: TaskState): boolean {
  return !task.isArchived && (task.status === 'Pending' || task.status === 'InProgress');
}

export function canArchive(task: TaskState): boolean {
  return !task.isArchived && task.status === 'Completed';
}

export function canUnarchive(task: TaskState): boolean {
  return task.isArchived;
}

export function canDelete(task: TaskState): boolean {
  return !task.isArchived;
}

export function primaryAction(task: TaskState): TaskAction | null {
  if (task.isArchived) return 'unarchive';
  switch (task.status) {
    case 'Pending':
      return 'start';
    case 'InProgress':
      return 'complete';
    case 'Completed':
      return 'archive';
    case 'Cancelled':
      return null;
  }
}

export function menuGroups(task: TaskState): readonly (readonly TaskMenuOption[])[] {
  if (task.isArchived) return [['open']];
  switch (task.status) {
    case 'Pending':
      return [
        ['complete', 'edit'],
        ['cancel', 'delete'],
      ];
    case 'InProgress':
      return [['cancel', 'edit'], ['delete']];
    case 'Completed':
    case 'Cancelled':
      return [['open'], ['delete']];
  }
}
