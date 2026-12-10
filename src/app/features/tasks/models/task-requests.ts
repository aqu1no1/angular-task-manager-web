import { TaskPriority, TaskStatus } from './task';

export interface CreateTaskRequest {
  title: string;
  description: string | null;
  priority: TaskPriority;
  dueDate: string | null;
}

export type UpdateTaskRequest = CreateTaskRequest;

export interface ChangeTaskStatusRequest {
  status: TaskStatus;
}
