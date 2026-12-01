import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/**
 * Componente raiz da aplicação, inicializado por `bootstrapApplication` em `main.ts`.
 *
 * Por enquanto só hospeda o `router-outlet`. O layout com o menu lateral e a
 * região de toasts entra no `app-shell`, na issue #9.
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
  imports: [RouterOutlet],
  template: '<router-outlet />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
