import { ParamMap, Params } from '@angular/router';

import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  TaskPriority,
  TaskStatus,
} from '@features/tasks/models/task';
import { TaskListQuery } from '@features/tasks/models/task-list-query';

export const LIST_SORTS = ['Newest', 'DueDate'] as const;
export type ListSort = (typeof LIST_SORTS)[number];

export const LIST_PAGE_SIZE = 8;
export const SEARCH_MAX_LENGTH = 100;

export interface TaskListFilters {
  page: number;
  status: TaskStatus | null;
  priority: TaskPriority | null;
  search: string;
  overdue: boolean;
  sort: ListSort;
}

export const DEFAULT_FILTERS: TaskListFilters = {
  page: 1,
  status: null,
  priority: null,
  search: '',
  overdue: false,
  sort: 'Newest',
};

function oneOf<T extends string>(values: readonly T[], value: string | null): T | null {
  return value !== null && (values as readonly string[]).includes(value) ? (value as T) : null;
}

export function positiveInt(value: string | null): number {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 ? number : DEFAULT_FILTERS.page;
}

export function parseTaskListParams(params: ParamMap): TaskListFilters {
  return {
    page: positiveInt(params.get('page')),
    status: oneOf(TASK_STATUSES, params.get('status')),
    priority: oneOf(TASK_PRIORITIES, params.get('priority')),
    search: (params.get('search') ?? '').trim().slice(0, SEARCH_MAX_LENGTH),
    overdue: params.get('overdue') === 'true',
    sort: oneOf(LIST_SORTS, params.get('sort')) ?? DEFAULT_FILTERS.sort,
  };
}

export function toTaskListParams(filters: TaskListFilters): Params {
  const params: Params = {};
  if (filters.page !== DEFAULT_FILTERS.page) params['page'] = filters.page;
  if (filters.status) params['status'] = filters.status;
  if (filters.priority) params['priority'] = filters.priority;
  if (filters.search.trim()) params['search'] = filters.search.trim();
  if (filters.overdue) params['overdue'] = 'true';
  if (filters.sort !== DEFAULT_FILTERS.sort) params['sort'] = filters.sort;
  return params;
}

export function toTaskListQuery(filters: TaskListFilters): TaskListQuery {
  return {
    page: filters.page,
    pageSize: LIST_PAGE_SIZE,
    status: filters.status ?? undefined,
    priority: filters.priority ?? undefined,
    search: filters.search.trim() || undefined,
    overdue: filters.overdue,
    archived: false,
    sort: filters.sort,
  };
}

export function hasActiveFilters(filters: TaskListFilters): boolean {
  return !!filters.status || !!filters.priority || !!filters.search.trim() || filters.overdue;
}
