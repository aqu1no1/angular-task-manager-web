# Arquitetura — estrutura feature-based

## Estrutura-alvo

```text
angular-task-manager-web/
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── release.yml
├── docs/
├── public/
│   └── i18n/            pt-BR.json · en.json · es.json
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── config/
│   │   │   ├── i18n/
│   │   │   └── interceptors/
│   │   │       ├── error.interceptor.ts
│   │   │       └── error.interceptor.spec.ts
│   │   ├── shared/
│   │   │   └── ui/
│   │   │       └── button/
│   │   │           ├── button.ts
│   │   │           ├── button.html
│   │   │           ├── button.scss
│   │   │           └── button.spec.ts
│   │   ├── features/
│   │   │   └── tasks/
│   │   │       ├── pages/
│   │   │       │   ├── task-list/
│   │   │       │   │   ├── task-list.ts
│   │   │       │   │   ├── task-list.html
│   │   │       │   │   ├── task-list.scss
│   │   │       │   │   └── task-list.spec.ts
│   │   │       │   └── task-detail/
│   │   │       ├── components/
│   │   │       │   ├── task-form/
│   │   │       │   │   ├── task-form.ts
│   │   │       │   │   ├── task-form.html
│   │   │       │   │   ├── task-form.scss
│   │   │       │   │   └── task-form.spec.ts
│   │   │       │   ├── task-card/
│   │   │       │   │   └── task-card.spec.ts
│   │   │       │   └── task-filters/
│   │   │       ├── data-access/
│   │   │       │   ├── task-api.ts
│   │   │       │   └── task-api.spec.ts
│   │   │       ├── models/
│   │   │       │   ├── task.ts
│   │   │       │   └── task-dto.ts
│   │   │       └── tasks.routes.ts
│   │   ├── layout/
│   │   │   ├── app-shell/
│   │   │   ├── header/
│   │   │   └── sidebar/
│   │   ├── app.ts
│   │   ├── app.html
│   │   ├── app.config.ts
│   │   ├── app.routes.ts
│   │   └── app.spec.ts
│   ├── environments/
│   ├── main.ts
│   └── styles.scss
├── e2e/
│   ├── tasks/
│   │   ├── create-task.spec.ts
│   │   ├── edit-task.spec.ts
│   │   ├── task-status.spec.ts
│   │   └── archive-task.spec.ts
│   ├── navigation.spec.ts
│   └── fixtures/
│       └── tasks.ts
├── playwright.config.ts
├── angular.json
├── package.json
├── pnpm-lock.yaml
├── Dockerfile
├── .dockerignore
├── CHANGELOG.md
└── README.md
```

**Atenção:** este é um desenho de destino, não uma lista de diretórios obrigatórios para criar no primeiro commit. Exemplos de arquivos dentro das pastas são ilustrativos, não estão implementados.

## Responsabilidade das áreas

| Pasta | Guardar aqui | Evitar aqui |
|---|---|---|
| `core/` | Configuração e infraestrutura transversais, como interceptors. | Regras específicas da feature de tarefas. |
| `shared/ui/` | Controles visuais realmente reutilizados. | Componentes ligados ao domínio de tarefas. |
| `features/tasks/pages/` | Componentes acessados por rota. | Regras de persistência e chamadas HTTP cruas. |
| `features/tasks/components/` | Formulário, cartão e filtros de tarefa. | Componentes de outras features. |
| `features/tasks/data-access/` | Serviço `TaskApi` com `HttpClient`. | HTML e layout. |
| `features/tasks/models/` | Tipos e DTOs TypeScript compatíveis com o contrato HTTP. | Regras sensíveis de backend. |
| `layout/` | Shell, header e sidebar da aplicação. | Operações específicas de tarefas. |
| `e2e/` | Jornadas do usuário no navegador. | Testes unitários de funções pequenas. |

## Convenções

- Organizar **por feature primeiro**, por tipo de arquivo apenas dentro da feature quando for útil.
- Manter testes `*.spec.ts` **próximos ao código**: co-location.
- Usar pasta `e2e/` **na raiz** para Playwright, pois os fluxos atravessam várias telas.
- Manter nomes de arquivos coerentes com o componente (`task-form.ts`, `task-form.html`, `task-form.spec.ts`).
- Um componente não precisa de arquivos de estilo próprios se Tailwind atender ao caso.
- Evitar abstrações genéricas criadas antecipadamente; mova para `shared/` quando houver reutilização real.

### Imports

Use os aliases do `tsconfig.json` em vez de caminhos relativos que sobem pastas (`../`):

| Alias | Pasta |
|---|---|
| `@core/*` | `src/app/core/*` |
| `@shared/*` | `src/app/shared/*` |
| `@layout/*` | `src/app/layout/*` |
| `@features/*` | `src/app/features/*` |
| `@environments/*` | `src/environments/*` |
| `@i18n/*` | `public/i18n/*` (JSON de tradução, usado nos testes) |
| `@testing/*` | `src/testing/*` (helpers de teste) |

```ts
import { LanguageService } from '@core/i18n/language.service';
import { TaskApi } from '@features/tasks/data-access/task-api';
```

`./` só para arquivos da mesma pasta, como o componente importando o próprio `.spec` ou um vizinho direto.

### JSDoc

JSDoc só em componentes e em `environments`. O restante do código não leva comentários.

- **Componente:** uma frase dizendo o que é, um parágrafo com o comportamento que não é óbvio pelo template (quando aparece, de onde vêm os dados, o que muda por estado) e um `@example` com o uso real.
- **`input()` e `output()`:** um `/** */` de uma linha em cada um, com `@default` quando houver valor padrão.
- **`environments`:** um `/** */` por chave, dizendo o que ela controla.

```ts
/**
 * Badge com o status de uma tarefa.
 *
 * Cada status tem cor, texto e ícone próprios, para que a cor nunca seja a
 * única informação. Tarefas arquivadas mostram o badge "Arquivada" ao lado.
 *
 * @example
 * ```html
 * <app-task-status-badge [status]="task.status" [archived]="task.isArchived" />
 * ```
 */
@Component({ selector: 'app-task-status-badge' /* ... */ })
export class TaskStatusBadge {
  /** Status vindo da API. */
  readonly status = input.required<TaskStatus>();
  /** Mostra também o badge "Arquivada". @default false */
  readonly archived = input(false);
}
```

## Como uma funcionalidade se conecta

```text
TaskList (página)
  ├── TaskFilters (UI)
  ├── TaskCard (UI)
  └── TaskApi (data-access)
          ↓
      HttpClient
          ↓
     ASP.NET Core
          ↓
       EF Core
          ↓
      PostgreSQL
```

## Padrões de implementação

- Componentes standalone, sem NgModules nas novas features.
- Nenhum texto fixo em template ou TypeScript: tudo passa por chave do Transloco, com tradução em `pt-BR`, `en` e `es` (ver [i18n](i18n.md)).
- `HttpClient` só dentro de `data-access/` (`TaskApi`), nunca direto em componente visual.
- Signals para estado local simples (filtros, seleção, loading); RxJS para fluxos HTTP e composição assíncrona.
- Reactive Forms tipados para criar e editar; a API continua validando as regras.
- Cada tela trata os estados `loading`, `empty`, `error` e `success`, e nunca mostra sucesso antes da resposta HTTP.
- Componentes próprios com Tailwind, sem Angular Material nem PrimeNG; SCSS só quando o Tailwind não resolver.
- Acessibilidade: labels, navegação por teclado, foco visível e mensagens de erro associadas aos campos.
- Tipos em `models/` espelham os DTOs da API (ver [Configuração](configuracao.md#contrato-da-api)), mas não validam a resposta em runtime.
