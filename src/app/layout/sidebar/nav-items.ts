import { Signal, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';

import { IconName } from '@shared/ui/icon/icon-name';

export type NavSection = 'home' | 'tasks' | 'archived';

export interface NavItem {
  section: NavSection;
  link: string;
  icon: IconName;
  label: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { section: 'home', link: '/', icon: 'home', label: 'nav.home' },
  { section: 'tasks', link: '/tasks', icon: 'list', label: 'nav.tasks' },
  { section: 'archived', link: '/tasks/archived', icon: 'archive', label: 'nav.archived' },
];

function sectionOf(url: string): NavSection | null {
  const path = url.split(/[?#]/)[0];
  if (path === '/') return 'home';
  if (path === '/tasks/archived' || path.startsWith('/tasks/archived/')) return 'archived';
  if (path === '/tasks' || path.startsWith('/tasks/')) return 'tasks';
  return null;
}

export function injectActiveSection(): Signal<NavSection | null> {
  const router = inject(Router);
  const url = toSignal(
    router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: router.url },
  );
  return computed(() => sectionOf(url()));
}
