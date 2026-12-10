import { TaskPriority, TaskStatus } from './task';

export const TASK_SORTS = ['Newest', 'DueDate', 'CompletedAt'] as const;
export type TaskSort = (typeof TASK_SORTS)[number];

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export interface TaskListQuery {
  page?: number;
  pageSize?: number;
  status?: TaskStatus;
  priority?: TaskPriority;
  search?: string;
  overdue?: boolean;
  archived?: boolean;
  sort?: TaskSort;
}
