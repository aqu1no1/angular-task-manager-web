import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Início · Task Manager',
    loadComponent: () => import('./features/tasks/pages/home/home').then((m) => m.Home),
  },
  {
    path: 'tasks',
    children: [
      {
        path: '',
        title: 'Tarefas · Task Manager',
        loadComponent: () =>
          import('./features/tasks/pages/task-list/task-list').then((m) => m.TaskList),
      },
      {
        path: 'new',
        title: 'Nova tarefa · Task Manager',
        loadComponent: () =>
          import('./features/tasks/pages/task-new/task-new').then((m) => m.TaskNew),
      },
      {
        path: 'archived',
        title: 'Arquivadas · Task Manager',
        loadComponent: () =>
          import('./features/tasks/pages/task-archived/task-archived').then(
            (m) => m.TaskArchived,
          ),
      },
      {
        path: ':id',
        title: 'Tarefa · Task Manager',
        loadComponent: () =>
          import('./features/tasks/pages/task-detail/task-detail').then((m) => m.TaskDetail),
      },
    ],
  },
  {
    path: '**',
    title: 'Página não encontrada · Task Manager',
    loadComponent: () =>
      import('./features/tasks/pages/not-found/not-found').then((m) => m.NotFound),
  },
];
