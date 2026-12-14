import { Routes } from '@angular/router';

import { unsavedChangesGuard } from '@features/tasks/guards/unsaved-changes.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'nav.home',
    loadComponent: () => import('@features/tasks/pages/home/home').then((m) => m.Home),
  },
  {
    path: 'tasks',
    children: [
      {
        path: '',
        title: 'nav.tasks',
        loadComponent: () =>
          import('@features/tasks/pages/task-list/task-list').then((m) => m.TaskList),
      },
      {
        path: 'new',
        title: 'tasks.new.title',
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('@features/tasks/pages/task-new/task-new').then((m) => m.TaskNew),
      },
      {
        path: 'archived',
        title: 'nav.archived',
        loadComponent: () =>
          import('@features/tasks/pages/task-archived/task-archived').then((m) => m.TaskArchived),
      },
      {
        path: ':id',
        title: 'tasks.detail.title',
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('@features/tasks/pages/task-detail/task-detail').then((m) => m.TaskDetail),
      },
    ],
  },
  {
    path: '**',
    title: 'notFound.title',
    loadComponent: () =>
      import('@features/tasks/pages/not-found/not-found').then((m) => m.NotFound),
  },
];
