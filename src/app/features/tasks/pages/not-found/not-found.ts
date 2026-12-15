import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { MobileAppBar } from '@layout/header/mobile-app-bar/mobile-app-bar';
import { Button } from '@shared/ui/button/button';
import { Icon } from '@shared/ui/icon/icon';

/**
 * Página exibida quando nenhuma rota corresponde ao endereço.
 *
 * Mostra o 404 em destaque, um texto curto e o link de volta para a lista de
 * tarefas, no mesmo formato do estado "não encontrada" do design.
 *
 * Carregada sob demanda pela rota `**` em `app.routes.ts`.
 *
 * @example
 * ```ts
 * { path: '**', loadComponent: () => import('@features/tasks/pages/not-found/not-found').then((m) => m.NotFound) }
 * ```
 */
@Component({
  selector: 'app-not-found',
  imports: [Button, Icon, MobileAppBar, RouterLink, TranslocoPipe],
  template: `
    <app-mobile-app-bar [title]="'notFound.title' | transloco" />
    <main class="mx-auto flex max-w-6xl flex-col px-4 py-6 sm:px-8 sm:py-10 lg:px-12">
      <section
        class="flex min-h-80 flex-col items-center justify-center gap-3.5 rounded-card border border-line bg-surface p-8 text-center"
      >
        <span
          class="font-mono text-[40px] font-medium tracking-[-0.04em] text-line-dashed"
          aria-hidden="true"
        >
          404
        </span>
        <div class="flex flex-col gap-1.5">
          <h1 class="text-title">{{ 'notFound.title' | transloco }}</h1>
          <p class="max-w-90 text-ink-muted">{{ 'notFound.text' | transloco }}</p>
        </div>
        <a appButton variant="secondary" routerLink="/tasks">
          <app-icon name="arrow-left" />
          {{ 'notFound.back' | transloco }}
        </a>
      </section>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {}
