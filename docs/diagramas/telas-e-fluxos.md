# Telas e fluxos

As telas seguem o [design do Task Manager](https://github.com/aqu1no1/designs/tree/main/task-manager) (versão 1.1.0). Abra o `index.html` daquela pasta no navegador para ver cada uma.

## Rotas

| Rota | Tela no design | Página (`features/tasks/pages/`) | Chamadas à API |
|---|---|---|---|
| `/` | `00-inicio.html` | `home` | `GET /api/tasks/summary`, `GET /api/tasks?overdue=true`, `GET /api/tasks?sort=DueDate`, `POST /api/tasks` (criação rápida) |
| `/tasks` | `01-tarefas.html` | `task-list` | `GET /api/tasks?page=&pageSize=&status=&priority=&search=&overdue=`, `GET /api/tasks/summary` (contadores das abas), `PATCH /api/tasks/{id}/status` (Iniciar, Concluir) |
| `/tasks/new` | `02-nova-tarefa.html` | `task-new` | `POST /api/tasks` |
| `/tasks/:id` | `03-detalhe.html`, `04-editar-modal.html` | `task-detail` | `GET /api/tasks/{id}`, `PUT`, `PATCH /status`, `POST /archive`, `DELETE` |
| `/tasks/archived` | `05-arquivadas.html` | `task-archived` | `GET /api/tasks?archived=true&sort=CompletedAt&search=`, `POST /api/tasks/{id}/unarchive` |
| qualquer outra | `06-estados.html` (404) | `not-found` | — |

O `layout/app-shell` tem a barra lateral (drawer recolhido que abre no hover ou no foco) com Início, Tarefas, Arquivadas e Nova tarefa, e os contadores vindos de `GET /api/tasks/summary`. No rodapé do drawer fica o seletor de idioma (🇧🇷 pt-BR · 🇺🇸 en · 🇪🇸 es), que ainda não está no design.

## Navegação

```mermaid
flowchart LR
    Home["/ Início"] --> List["/tasks Lista"]
    Home --> New["/tasks/new Nova tarefa"]
    Home --> Detail["/tasks/:id Detalhe"]
    List --> Detail
    List --> New
    New -- "201" --> Detail
    Detail -- "Editar" --> Edit{{"Modal de edição"}}
    Detail -- "Excluir" --> Delete{{"Modal de confirmação"}}
    Delete -- "204" --> List
    Detail -- "Arquivar" --> Archived["/tasks/archived Arquivadas"]
    Archived -- "Desarquivar" --> List
```

## Ações por status

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Pending: Criar tarefa
    Pending --> InProgress: Iniciar
    Pending --> Completed: Concluir
    Pending --> Cancelled: Cancelar
    InProgress --> Completed: Concluir
    InProgress --> Cancelled: Cancelar
    state "Completed + arquivada" as Archived
    Completed --> Archived: Arquivar
    Archived --> Completed: Desarquivar
```

| Status | Botões no detalhe | Observações |
|---|---|---|
| Pendente | Iniciar, Concluir, Cancelar, Editar, Excluir | — |
| Em andamento | Concluir, Cancelar, Editar, Excluir | — |
| Concluída | Arquivar, Excluir | Sem editar; `CompletedAt` vem do servidor |
| Cancelada | Excluir | Estado final |
| Arquivada | Desarquivar | Somente leitura: sem editar, mudar status ou excluir |

Os botões só aparecem quando a ação é permitida, mas a API continua sendo a fonte da verdade: se ela responder `409`, a tela mostra o `detail` e recarrega a tarefa.

## Estados da interface

Do `06-estados.html`: nunca mostrar sucesso antes da resposta HTTP.

| Estado | Quando | O que mostrar |
|---|---|---|
| Carregando | Requisição em andamento | Esqueleto da lista ou do detalhe; botões de envio desabilitados |
| Vazio | `totalCount` igual a 0 | "Nenhuma tarefa encontrada", com Limpar filtros e Nova tarefa |
| Erro de rede | Sem resposta da API | "Não foi possível carregar as tarefas" e Tentar novamente |
| `400` | Validação | Erros nos campos (`errors` do `ValidationProblemDetails`), sem perder o que foi digitado |
| `404` | Tarefa inexistente | "Essa tarefa não existe mais" e Voltar para tarefas |
| `409` | Regra de negócio | `detail` do `ProblemDetails` no modal ou em um toast, sem perder o formulário |
| Sucesso | Depois da resposta | Toast de confirmação |
