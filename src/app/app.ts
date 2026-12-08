import { ChangeDetectionStrategy, Component } from '@angular/core';

import { AppShell } from '@layout/app-shell/app-shell';

/**
 * Componente raiz da aplicação, inicializado por `bootstrapApplication` em `main.ts`.
 *
 * Só hospeda o `app-shell`, que monta o menu lateral, a página da rota e a
 * região de toasts.
 *
 * @example
 * ```html
 * <body>
 *   <app-root></app-root>
 * </body>
 * ```
 */
@Component({
  selector: 'app-root',
  imports: [AppShell],
  template: '<app-shell />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
