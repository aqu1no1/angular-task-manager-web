import { Page as BrowserPage, Route, test as base, expect } from '@playwright/test';

import { Page } from '@features/tasks/models/page';
import { Task, TaskPriority, TaskStatus } from '@features/tasks/models/task';
import { CreateTaskRequest } from '@features/tasks/models/task-requests';
import { TaskSummary } from '@features/tasks/models/task-summary';

type Seed = Partial<Task> & Pick<Task, 'title'>;

interface Failure {
  method: string;
  path: RegExp;
  status: number;
  body: object;
}

const TRANSITIONS: Record<TaskStatus, readonly TaskStatus[]> = {
  Pending: ['InProgress', 'Cancelled'],
  InProgress: ['Completed', 'Cancelled'],
  Completed: [],
  Cancelled: [],
};

const PRIORITY_RANK: Record<TaskPriority, number> = { High: 0, Medium: 1, Low: 2 };

const NOW = new Date();

function daysFromNow(days: number): string {
  return new Date(NOW.getTime() + days * 86_400_000).toISOString();
}

function problem(status: number, code: string, detail: string, errors?: object): object {
  return { status, title: detail, detail, code, ...(errors ? { errors } : {}) };
}

export class FakeTaskApi {
  private tasks: Task[] = [];
  private failures: Failure[] = [];
  private nextId = 1;
  readonly requests: string[] = [];

  seed(...seeds: Seed[]): Task[] {
    const created = seeds.map((seed, index) => this.build(seed, index));
    this.tasks.push(...created);
    return created;
  }

  seedMany(count: number, overrides: Partial<Task> = {}): Task[] {
    return this.seed(
      ...Array.from({ length: count }, (_, index) => ({
        title: `Tarefa ${String(index + 1).padStart(2, '0')}`,
        ...overrides,
      })),
    );
  }

  find(title: string): Task | undefined {
    return this.tasks.find((task) => task.title === title);
  }

  failNext(method: string, path: RegExp, status: number, body: object): void {
    this.failures.push({ method, path, status, body });
  }

  async attach(page: BrowserPage): Promise<void> {
    await page.route('**/api/**', (route) => this.handle(route));
  }

  private build(seed: Seed, index: number): Task {
    const createdAt = seed.createdAt ?? daysFromNow(-30 + index);
    const task: Task = {
      id: `task-${this.nextId++}`,
      description: null,
      status: 'Pending',
      priority: 'Medium',
      dueDate: null,
      completedAt: null,
      isArchived: false,
      isOverdue: false,
      createdAt,
      updatedAt: createdAt,
      ...seed,
    };
    return { ...task, isOverdue: this.overdue(task) };
  }

  private overdue(task: Task): boolean {
    const open = task.status === 'Pending' || task.status === 'InProgress';
    return open && task.dueDate !== null && new Date(task.dueDate) < NOW;
  }

  private async handle(route: Route): Promise<void> {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();
    const path = url.pathname.replace(/^\/api/, '');
    this.requests.push(`${method} ${path}${url.search}`);

    const failure = this.failures.find((item) => item.method === method && item.path.test(path));
    if (failure) {
      this.failures.splice(this.failures.indexOf(failure), 1);
      return this.reply(route, failure.status, failure.body);
    }

    const body: unknown = request.postDataJSON();
    const [, , id, action] = path.split('/');

    if (method === 'GET' && path === '/tasks') return this.reply(route, 200, this.list(url));
    if (method === 'GET' && path === '/tasks/summary')
      return this.reply(route, 200, this.summary());
    if (method === 'POST' && path === '/tasks')
      return this.create(route, body as CreateTaskRequest);

    const task = this.tasks.find((item) => item.id === id);
    if (!task) {
      return this.reply(route, 404, problem(404, 'TASK_NOT_FOUND', 'Task not found.'));
    }
    if (method === 'GET' && !action) return this.reply(route, 200, task);
    if (method === 'PUT' && !action) return this.update(route, task, body as CreateTaskRequest);
    if (method === 'PATCH' && action === 'status') {
      return this.changeStatus(route, task, (body as { status: TaskStatus }).status);
    }
    if (method === 'POST' && action === 'archive') return this.archive(route, task, true);
    if (method === 'POST' && action === 'unarchive') return this.archive(route, task, false);
    if (method === 'DELETE' && !action) return this.remove(route, task);

    return this.reply(route, 405, problem(405, 'METHOD_NOT_ALLOWED', 'Not supported.'));
  }

  private list(url: URL): Page<Task> {
    const params = url.searchParams;
    const page = Number(params.get('page') ?? 1);
    const pageSize = Number(params.get('pageSize') ?? 20);
    const search = params.get('search')?.toLowerCase();
    const archived = params.get('archived') === 'true';

    const items = this.tasks
      .filter((task) => task.isArchived === archived)
      .filter((task) => !params.get('status') || task.status === params.get('status'))
      .filter((task) => !params.get('priority') || task.priority === params.get('priority'))
      .filter((task) => params.get('overdue') !== 'true' || task.isOverdue)
      .filter(
        (task) =>
          !search ||
          task.title.toLowerCase().includes(search) ||
          (task.description ?? '').toLowerCase().includes(search),
      )
      .toSorted(this.comparator(params.get('sort') ?? 'Newest'));

    return {
      items: items.slice((page - 1) * pageSize, page * pageSize),
      page,
      pageSize,
      totalCount: items.length,
      totalPages: Math.ceil(items.length / pageSize),
    };
  }

  private comparator(sort: string): (a: Task, b: Task) => number {
    if (sort === 'DueDate') {
      return (a, b) =>
        (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999') ||
        PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    }
    if (sort === 'CompletedAt') {
      return (a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? '');
    }
    return (a, b) => b.createdAt.localeCompare(a.createdAt);
  }

  private summary(): TaskSummary {
    const active = this.tasks.filter((task) => !task.isArchived);
    const count = (status: TaskStatus) => active.filter((task) => task.status === status).length;
    return {
      total: active.length,
      pending: count('Pending'),
      inProgress: count('InProgress'),
      completed: count('Completed'),
      cancelled: count('Cancelled'),
      overdue: active.filter((task) => task.isOverdue).length,
      archived: this.tasks.length - active.length,
    };
  }

  private validate(route: Route, request: CreateTaskRequest): boolean {
    const title = request.title?.trim() ?? '';
    if (title.length >= 3 && title.length <= 100) return true;
    void this.reply(
      route,
      400,
      problem(400, 'VALIDATION_FAILED', 'One or more validation errors occurred.', {
        Title: ['Title must have between 3 and 100 characters.'],
      }),
    );
    return false;
  }

  private create(route: Route, request: CreateTaskRequest): Promise<void> {
    if (!this.validate(route, request)) return Promise.resolve();
    const [task] = this.seed({ ...request, createdAt: NOW.toISOString() });
    return this.reply(route, 201, task);
  }

  private update(route: Route, task: Task, request: CreateTaskRequest): Promise<void> {
    if (task.isArchived) return this.conflict(route, 'TASK_ARCHIVED');
    if (task.status !== 'Pending' && task.status !== 'InProgress') {
      return this.conflict(route, 'TASK_NOT_EDITABLE');
    }
    if (!this.validate(route, request)) return Promise.resolve();
    return this.save(route, task, { ...request });
  }

  private changeStatus(route: Route, task: Task, status: TaskStatus): Promise<void> {
    if (task.isArchived) return this.conflict(route, 'TASK_ARCHIVED');
    if (!TRANSITIONS[task.status].includes(status)) {
      return this.conflict(route, 'INVALID_TRANSITION');
    }
    return this.save(route, task, {
      status,
      completedAt: status === 'Completed' ? NOW.toISOString() : null,
    });
  }

  private archive(route: Route, task: Task, archived: boolean): Promise<void> {
    if (archived && task.isArchived) return this.conflict(route, 'TASK_ARCHIVED');
    if (!archived && !task.isArchived) return this.conflict(route, 'TASK_NOT_ARCHIVED');
    if (archived && task.status !== 'Completed') return this.conflict(route, 'TASK_NOT_COMPLETED');
    return this.save(route, task, { isArchived: archived });
  }

  private remove(route: Route, task: Task): Promise<void> {
    if (task.isArchived) return this.conflict(route, 'TASK_ARCHIVED');
    this.tasks = this.tasks.filter((item) => item.id !== task.id);
    return route.fulfill({ status: 204 });
  }

  private save(route: Route, task: Task, changes: Partial<Task>): Promise<void> {
    Object.assign(task, changes, { updatedAt: NOW.toISOString() });
    task.isOverdue = this.overdue(task);
    return this.reply(route, 200, task);
  }

  private conflict(route: Route, code: string): Promise<void> {
    return this.reply(route, 409, problem(409, code, `Conflict: ${code}.`));
  }

  private reply(route: Route, status: number, body: object): Promise<void> {
    return route.fulfill({
      status,
      contentType: status >= 400 ? 'application/problem+json' : 'application/json',
      body: JSON.stringify(body),
    });
  }
}

export const test = base.extend<{ api: FakeTaskApi }>({
  api: [
    async ({ page }, use) => {
      const api = new FakeTaskApi();
      await api.attach(page);
      await use(api);
    },
    { auto: true },
  ],
});

export function toasts(page: BrowserPage) {
  return page.getByRole('region', { name: 'Notificações' });
}

export { daysFromNow, expect };
