# Configuração e comunicação com a API

## Ambiente de desenvolvimento

- A API [`dotnet-task-manager-api`](https://github.com/aqu1no1/dotnet-task-manager-api) roda em `http://localhost:5186` (perfil `http` do `launchSettings.json`), com o PostgreSQL do Docker Compose do próprio repositório da API.
- O Angular usa caminhos relativos (`/api/tasks`) e um proxy de desenvolvimento encaminha `/api` para a API. Exemplo de `proxy.conf.json`:

  ```json
  {
    "/api": {
      "target": "http://localhost:5186",
      "secure": false
    }
  }
  ```

  Referenciado em `angular.json` (`serve.options.proxyConfig`), assim não é preciso configurar CORS em desenvolvimento.
- O prefixo `/api` vem de `src/environments/environment.ts` (`apiBaseUrl`) e chega ao código pelo token `API_BASE_URL` (`core/config/api-base-url.ts`). Só o `TaskApi` monta URLs; o `error.interceptor` só trata respostas que começam com esse prefixo.
- Em produção, decidir entre um proxy reverso que serve o Angular e encaminha `/api` (mesma origem) ou origens separadas com CORS na API.
- Nada de segredo em arquivos do front-end: o bundle vai inteiro para o navegador.
- Em desenvolvimento, a API publica o contrato em `/openapi/v1.json` e a referência interativa em `/scalar`.

## Contrato da API

Resumo do que o front consome. O contrato completo está em `docs/arquitetura.md#contrato-http` do repositório da API.

| Método | Rota | Uso no front | Respostas |
|---|---|---|---|
| `GET` | `/api/tasks` | Lista de tarefas e arquivadas | `200`, `400` |
| `GET` | `/api/tasks/summary` | Contadores da Home, abas e barra lateral | `200` |
| `GET` | `/api/tasks/{id}` | Detalhe | `200`, `404` |
| `POST` | `/api/tasks` | Nova tarefa (Home e `/tasks/new`) | `201`, `400` |
| `PUT` | `/api/tasks/{id}` | Modal de edição | `200`, `400`, `404`, `409` |
| `PATCH` | `/api/tasks/{id}/status` | Iniciar, concluir, cancelar | `200`, `400`, `404`, `409` |
| `POST` | `/api/tasks/{id}/archive` | Arquivar concluída | `200`, `404`, `409` |
| `POST` | `/api/tasks/{id}/unarchive` | Desarquivar | `200`, `404`, `409` |
| `DELETE` | `/api/tasks/{id}` | Excluir (modal de confirmação) | `204`, `404`, `409` |

Parâmetros da listagem: `page` (1), `pageSize` (20, até 100), `status`, `priority`, `search`, `overdue`, `archived` e `sort` (`Newest`, `DueDate`, `CompletedAt`). A resposta é paginada.

Erros chegam como `ProblemDetails` (`application/problem+json`): `400` traz `errors` por campo quando é validação de DTO, `409` traz `detail` com a regra violada.

Formatos de referência para `features/tasks/models/`:

```ts
export type TaskStatus = 'Pending' | 'InProgress' | 'Completed' | 'Cancelled';
export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  completedAt: string | null;
  isArchived: boolean;
  isOverdue: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Page<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface TaskSummary {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  cancelled: number;
  overdue: number;
  archived: number;
}
```

- Enums trafegam como texto; números são rejeitados pela API.
- Datas são ISO 8601 em UTC. A tela mostra horário local e envia `dueDate` convertido para UTC, como no design da Nova tarefa.
- Regras que a tela deve refletir: título de 3 a 100 caracteres após `Trim()`, descrição até 2.000; transições `Pending → InProgress | Completed | Cancelled` e `InProgress → Completed | Cancelled`; só concluídas arquivam; arquivadas não são editadas, não mudam de status nem são excluídas.
