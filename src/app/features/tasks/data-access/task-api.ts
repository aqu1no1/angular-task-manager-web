import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '@core/config/api-base-url';
import { Page } from '@features/tasks/models/page';
import { Task, TaskStatus } from '@features/tasks/models/task';
import { TaskListQuery } from '@features/tasks/models/task-list-query';
import { CreateTaskRequest, UpdateTaskRequest } from '@features/tasks/models/task-requests';
import { TaskSummary } from '@features/tasks/models/task-summary';

function toParams(query: TaskListQuery): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '' || value === false) continue;
    params = params.set(key, String(value));
  }
  return params;
}

@Injectable({ providedIn: 'root' })
export class TaskApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}/tasks`;

  list(query: TaskListQuery = {}): Observable<Page<Task>> {
    return this.http.get<Page<Task>>(this.url, { params: toParams(query) });
  }

  summary(): Observable<TaskSummary> {
    return this.http.get<TaskSummary>(`${this.url}/summary`);
  }

  get(id: string): Observable<Task> {
    return this.http.get<Task>(`${this.url}/${encodeURIComponent(id)}`);
  }

  create(request: CreateTaskRequest): Observable<Task> {
    return this.http.post<Task>(this.url, request);
  }

  update(id: string, request: UpdateTaskRequest): Observable<Task> {
    return this.http.put<Task>(`${this.url}/${encodeURIComponent(id)}`, request);
  }

  changeStatus(id: string, status: TaskStatus): Observable<Task> {
    return this.http.patch<Task>(`${this.url}/${encodeURIComponent(id)}/status`, { status });
  }

  archive(id: string): Observable<Task> {
    return this.http.post<Task>(`${this.url}/${encodeURIComponent(id)}/archive`, null);
  }

  unarchive(id: string): Observable<Task> {
    return this.http.post<Task>(`${this.url}/${encodeURIComponent(id)}/unarchive`, null);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${encodeURIComponent(id)}`);
  }
}
