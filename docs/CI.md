# CI, Docker, CHANGELOG e releases

## Decisões firmes

- Frontend e backend em **repositórios distintos**, com pipelines e versões independentes.
- CI automática em Pull Requests e push na `main`.
- Releases **manuais** pelo GitHub Actions (`workflow_dispatch`).
- Versionamento SemVer e histórico em `CHANGELOG.md`, seguindo Keep a Changelog.
- Docker para empacotar e executar a aplicação frontend.

## Organização sugerida no repositório frontend

```text
.github/
├── workflows/
│   ├── ci.yml
│   └── release.yml
└── PULL_REQUEST_TEMPLATE.md
Dockerfile
.dockerignore
CHANGELOG.md
```

## Pipeline CI

O `.github/workflows/ci.yml` roda em todo Pull Request e em push na `main`, com quatro jobs em paralelo:

| Job | Comandos |
|---|---|
| Lint and format | `pnpm lint` (Oxlint, avisos viram erro) e `pnpm format:check` (Oxfmt) |
| Unit tests | `pnpm test` (Vitest pelo builder `@angular/build:unit-test`) |
| Build | `pnpm build` (inclui a checagem dos templates pelo compilador Angular) |
| E2E | `tsc -p e2e/tsconfig.json` e `pnpm test:e2e` (Playwright no Chromium, com a API simulada) |

Todos instalam com `pnpm install --frozen-lockfile` e Node 24. O E2E guarda os navegadores do Playwright em cache pela versão instalada e, quando falha, publica o relatório HTML como artefato por 7 dias.

Visão completa planejada:

```text
Pull Request / push main
        |
        v
PNPM install (lockfile congelado)
        |
        +--> Oxlint + Oxfmt --check
        |
        +--> Angular build
        |
        +--> Vitest (unitários, componentes, HTTP simulado)
        |
        +--> Playwright (E2E com frontend e mocks)
        |
        v
   Revisão e merge
```

**Sugestão prática:** jobs de quality/build/unit podem ser paralelos; E2E pode ser separado, com cache e instalação de navegadores, e requer app ativo. Não transformar E2E com mocks em alegação de integração real do backend.

## Futuro E2E full stack

Se decidir testar fluxo real, configurar integração entre:

1. `angular-task-manager-web` (servidor ou build servido);
2. `dotnet-task-manager-api`;
3. PostgreSQL isolado de testes.

O E2E full stack é uma **evolução futura**, não parte obrigatória do primeiro MVP.

## Release manual proposta

```text
Run workflow
  -> versão informada (ex.: 0.1.0)
  -> validar versão e seção do CHANGELOG
  -> executar verificações necessárias
  -> construir artefatos
  -> criar tag v0.1.0, se ainda inexistente
  -> publicar GitHub Release
```

Uma publicação do frontend **não deve disparar automaticamente** uma release da API .NET, nem o inverso.

## CHANGELOG

O `CHANGELOG.md` segue o [Keep a Changelog 1.1.0](https://keepachangelog.com/pt-BR/1.1.0/) e o [SemVer 2.0.0](https://semver.org/lang/pt-BR/spec/v2.0.0.html):

- Cada PR com mudança visível para quem usa o site adiciona uma linha em `## [Unreleased]`, no grupo certo: `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed` ou `Security`. Só esses seis grupos, e grupos vazios não ficam no arquivo.
- A linha descreve o efeito para o usuário (tela, fluxo, comportamento), não o commit. Refatoração, testes e CI ficam fora, a menos que mudem o comportamento.
- Na release, `[Unreleased]` vira `## [X.Y.Z] - AAAA-MM-DD`, um `## [Unreleased]` vazio volta ao topo e os links de comparação no fim do arquivo são atualizados.
- `PATCH` para correções, `MINOR` para funcionalidades compatíveis, `MAJOR` para mudanças incompatíveis. Enquanto o front estiver em `0.y.z`, mudanças incompatíveis sobem o `MINOR`.
- A versão do front é independente da API e do design; quando uma mudança acompanha a API ou o design, a linha cita a versão deles (por exemplo, "listagem paginada, API 0.1.0").

## Docker

- Objetivo: disponibilizar os arquivos estáticos de produção do Angular por servidor web em container.
- Uma opção comum: build com Node/PNPM e imagem final com Nginx (multi-stage).
- Configurar fallback de SPA para que rotas Angular funcionem após refresh.
- Definir encaminhamento de `/api` para a API .NET no ambiente escolhido.
- O Docker Compose do PostgreSQL permanece no **repositório da API**, conforme decisão anterior.

## Segurança e qualidade

- Menor nível possível de permissões no `GITHUB_TOKEN`.
- Não publicar credenciais nos artefatos, logs ou bundle Angular.
- Bloquear merge quando verificações mandatórias falharem.
- Versionar `pnpm-lock.yaml` e instalar com lockfile congelado em CI.
- Só marcar uma suíte como verificada quando ela realmente executar testes.
