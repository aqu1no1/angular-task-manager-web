import { Page } from '@features/tasks/models/page';
import { Task } from '@features/tasks/models/task';
import { TaskSummary } from '@features/tasks/models/task-summary';

export const summaryFixture: TaskSummary = {
  total: 32,
  pending: 12,
  inProgress: 7,
  completed: 9,
  cancelled: 4,
  overdue: 3,
  archived: 6,
};

export function taskFixture(id: string, overrides: Partial<Task> = {}): Task {
  return {
    id,
    title: `Tarefa ${id}`,
    description: 'Descrição',
    status: 'Pending',
    priority: 'Medium',
    dueDate: null,
    completedAt: null,
    isArchived: false,
    isOverdue: false,
    createdAt: '2026-10-20T12:00:00Z',
    updatedAt: '2026-10-20T12:00:00Z',
    ...overrides,
  };
}

export function pageFixture(
  items: Task[],
  page = 1,
  totalCount = items.length,
  pageSize = 8,
): Page<Task> {
  return { items, page, pageSize, totalCount, totalPages: Math.ceil(totalCount / pageSize) };
}
