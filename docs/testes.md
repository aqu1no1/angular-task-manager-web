# Testes e comandos

## Divisão adotada

| Tipo | Ferramentas | Local | Objetivo |
|---|---|---|---|
| Unitários | Vitest | Ao lado do arquivo `.ts` | Testar funções e regras de apresentação isoladas. |
| Componentes | Vitest + Angular TestBed | `*.spec.ts` junto ao componente | Verificar renderização e interação. |
| HTTP integrado ao Angular (simulado) | Vitest + `HttpTestingController` | `data-access/task-api.spec.ts` | Validar método, URL, body e tratamento de respostas sem API real. |
| E2E | Playwright | `e2e/` | Simular navegação e jornadas do usuário no navegador. |

**Terminologia:** teste de serviço HTTP com resposta simulada exercita a integração entre código Angular e HttpClient, mas **não** comprova integração real com ASP.NET Core/PostgreSQL.

## Casos recomendados

### Unitários / componentes (Vitest)

- Formulário não permite envio com título abaixo do mínimo.
- Estado de loading impede envio duplicado quando apropriado.
- `TaskCard` mostra título, status e prioridade corretamente.
- `TaskFilters` emite a seleção ao usuário.
- Tela de lista apresenta um estado vazio sem tarefas.
- Mensagens de erro da API são mostradas sem expor detalhes sensíveis.

### Serviços HTTP simulados (Vitest)

- `list()` usa `GET /api/tasks` com os parâmetros de paginação e filtros.
- `create()` usa `POST /api/tasks` com corpo correto.
- Erros 400/409/500 são tratados conforme a política da aplicação.
- Query parameters de filtros são montados corretamente quando implementados.
- Testes verificam que não sobraram requisições inesperadas.

### E2E (Playwright)

- Usuário abre a rota de tarefas e vê o título da página.
- Usuário cria tarefa pelo formulário e recebe confirmação visível.
- Usuário edita tarefa e encontra os novos dados.
- Usuário filtra por status e vê somente itens pertinentes.
- Usuário arquiva tarefa concluída e não consegue editar tarefa arquivada.
- Usuário encontra feedback claro quando a API devolve erro.
- Navegação entre listagem e detalhes funciona.

As regras de negócio definitivas são impostas pela API .NET. O E2E valida que o frontend se comporta corretamente diante de sucesso e rejeição.

## Como o E2E está montado

- `playwright.config.ts` sobe o `ng serve` na porta 4321 e roda no Chromium, com o idioma `pt-BR` e o fuso de São Paulo.
- `e2e/fixtures/tasks.ts` tem a `FakeTaskApi`: uma API em memória ligada por `page.route('**/api/**')` em todo teste. Ela aplica as mesmas regras da API .NET (transições de status, arquivar só concluídas, arquivadas somente leitura, validação do título) e devolve `ProblemDetails` com `code` nos erros. `seed()` cria os dados de cada teste, e `failNext()` força a próxima resposta de um endpoint, para cobrir 400, 409 e 500.
- O projeto `desktop` (1280 px) roda todas as jornadas. Os projetos `tablet` (768 px) e `phone` (360 px) rodam só o `layout.spec.ts`, que confere que nenhuma tela rola na horizontal.
- Imports pelo alias `@e2e/*`, declarado em `e2e/tsconfig.json`.

```bash
pnpm exec playwright install chromium   # uma vez
pnpm test:e2e                           # todos os projetos
pnpm test:e2e --project=desktop         # só as jornadas
pnpm test:e2e:ui                        # modo interativo
pnpm test:e2e:report                    # abre o último relatório
```

## Dois modos de E2E

1. **E2E com API simulada (primeiro passo):** usar `page.route()` ou fixtures para responder chamadas HTTP. É rápido e isolado, mas não testa o backend.
2. **E2E full stack (depois):** iniciar Angular, ASP.NET Core e PostgreSQL de testes; gerar dados de forma reproduzível e limpar o ambiente. Exercita ponta a ponta real.

## Boas práticas

- Priorizar testes de comportamento observável, não detalhes internos de implementação.
- Preferir seletores acessíveis no Playwright (`getByRole`, `getByLabel`) em vez de classes CSS frágeis.
- Evitar `waitForTimeout` como mecanismo normal de espera; usar as asserções e espera automática.
- Testes isolados: não depender da ordem de execução nem compartilhar dados mutáveis.
- Falhas na CI devem bloquear merge; testes inexistentes não devem ser relatados como aprovados.
- Manter Playwright e Vitest como verificações distintas, mesmo que sejam ambas executadas na CI.

## Estrutura mínima de testes no início

```text
src/app/features/tasks/
├── pages/task-list/task-list.spec.ts
├── components/task-form/task-form.spec.ts
└── data-access/task-api.spec.ts

e2e/
└── navigation.spec.ts
```

Adicione os demais arquivos progressivamente, à medida que a funcionalidade existir.

## Dependências e ferramentas

Executar na raiz do repositório Angular já criado:

```bash
pnpm install
pnpm add -D oxlint oxfmt
```

Para configurar Playwright, siga o assistente oficial de instalação e confirme a instalação dos navegadores. O comando usual é:

```bash
pnpm create playwright
```

A forma exata de instalar Vitest depende da configuração e da versão do Angular CLI usada pelo projeto; não misture manualmente runners diferentes sem verificar o builder de testes.

## Scripts sugeridos para o package.json

São **exemplos de nomes de script**; incorpore-os ao `package.json` real e confira a compatibilidade da versão instalada.

```json
{
  "scripts": {
    "start": "ng serve",
    "build": "ng build",
    "lint": "oxlint .",
    "format": "oxfmt .",
    "format:check": "oxfmt --check .",
    "test": "ng test --watch=false",
    "test:watch": "ng test",
    "test:coverage": "ng test --watch=false --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:e2e:report": "playwright show-report"
  }
}
```

## Rotina de desenvolvimento

```bash
pnpm start
pnpm lint
pnpm format:check
pnpm test
pnpm build
pnpm test:e2e
```

`test:e2e` requer o app em execução ou `webServer` no `playwright.config.ts`.

## Atenção a linter/formatter

- Oxlint é o linter principal para TS/JS, mas não garante sozinho lint específico de templates Angular.
- O build do Angular também deve rodar na CI, incluindo verificações do compilador de templates.
- Oxfmt precisa reconhecer arquivos `.html` como templates Angular conforme a versão/configuração utilizada.

## Exemplos didáticos

Estes trechos ilustram conceitos e devem ser **adaptados aos nomes reais do seu código**. Não são testes executáveis por si só sem os componentes, rotas e configurações correspondentes.

### 1. Unitário com Vitest

Um exemplo de função pura que calcula a descrição de uma prioridade:

```ts
export function labelPriority(priority: number): string {
  return priority === 2 ? 'Alta' : 'Normal';
}
```

```ts
import { describe, expect, it } from 'vitest';
import { labelPriority } from './priority-label';

describe('labelPriority', () => {
  it('mostra Alta para prioridade 2', () => {
    expect(labelPriority(2)).toBe('Alta');
  });
});
```

A vantagem é conseguir testar a regra de apresentação sem navegador nem API.

### 2. Teste de HTTP simulado com Angular

Conceito: configurar o cliente HTTP de testes, chamar o método do serviço, verificar a requisição e responder manualmente.

```ts
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';

// Configuração ilustrativa dentro de um teste:
TestBed.configureTestingModule({
  providers: [provideHttpClient(), provideHttpClientTesting()],
});

const httpMock = TestBed.inject(HttpTestingController);
// Chame o método do seu serviço, depois use:
// const request = httpMock.expectOne('/api/tasks');
// expect(request.request.method).toBe('GET');
// request.flush([{ id: '1', title: 'Estudar Angular' }]);
// httpMock.verify();
```

**Atenção:** o trecho é propositalmente parcial; para um teste real falta configurar o serviço e assinar/aguardar o Observable.

### 3. E2E com Playwright

```ts
import { test, expect } from '@playwright/test';

test('usuário consegue abrir a lista', async ({ page }) => {
  await page.goto('/tasks');
  await expect(
    page.getByRole('heading', { name: 'Minhas tarefas' }),
  ).toBeVisible();
});
```

O teste pressupõe que `baseURL` esteja configurado, que a rota `/tasks` exista e que a tela tenha um heading acessível com esse nome.

### 4. E2E simulando uma resposta HTTP

```ts
await page.route('**/api/tasks?*', async route => {
  await route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      items: [{ id: '1', title: 'Estudar Angular', status: 'Pending', priority: 'Medium' }],
      page: 1,
      pageSize: 20,
      totalCount: 1,
      totalPages: 1,
    }),
  });
});
```

Este mock ajuda a verificar a renderização, mas o contrato mostrado é **apenas ilustrativo**; ajuste ao JSON realmente devolvido pelo ASP.NET Core.

> Nos exemplos de mock, use o formato real da API: a listagem é paginada (`{ items, page, pageSize, totalCount, totalPages }`) e `status`/`priority` vêm como texto, por exemplo `"InProgress"`. Veja [Configuração](configuracao.md#contrato-da-api).
