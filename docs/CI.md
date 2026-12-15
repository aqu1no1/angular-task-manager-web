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
| Docker image | Build da imagem, sem publicar, e um teste rápido: a raiz e `/tasks` respondem com o `index.html`, e um arquivo inexistente dá 404 |

Todos instalam com `pnpm install --frozen-lockfile` e Node 24. O job de E2E entra com o Playwright, na issue #20.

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

## Release manual

O `.github/workflows/release.yml` segue o modelo do `dotnet-task-manager-api` e roda pelo **Run workflow** na `main`, informando a versão (`v0.1.0`):

1. **Preflight:** a execução precisa estar na `main`, no último commit dela; a versão precisa seguir `vMAJOR.MINOR.PATCH` e bater com o `version` do `package.json`; o `CHANGELOG.md` precisa ter a seção `## [X.Y.Z] - AAAA-MM-DD`; e a tag e a release ainda não podem existir.
2. **CI reutilizável:** roda o `ci.yml` inteiro pelo `workflow_call`.
3. **Publicação:** faz o build, compacta o `dist` em `angular-task-manager-web_vX.Y.Z.zip`, tira as notas da seção do CHANGELOG, cria a tag anotada e publica a GitHub Release com o zip anexado.

Antes de rodar: suba o `version` do `package.json`, transforme o `[Unreleased]` na seção datada e atualize os links no fim do CHANGELOG, num PR mergeado na `main`.

Uma publicação do frontend **não deve disparar automaticamente** uma release da API .NET, nem o inverso.

## CHANGELOG

O `CHANGELOG.md` segue o [Keep a Changelog 1.1.0](https://keepachangelog.com/pt-BR/1.1.0/) e o [SemVer 2.0.0](https://semver.org/lang/pt-BR/spec/v2.0.0.html):

- Cada PR com mudança visível para quem usa o site adiciona uma linha em `## [Unreleased]`, no grupo certo: `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed` ou `Security`. Só esses seis grupos, e grupos vazios não ficam no arquivo.
- A linha descreve o efeito para o usuário (tela, fluxo, comportamento), não o commit. Refatoração, testes e CI ficam fora, a menos que mudem o comportamento.
- Na release, `[Unreleased]` vira `## [X.Y.Z] - AAAA-MM-DD`, um `## [Unreleased]` vazio volta ao topo e os links de comparação no fim do arquivo são atualizados.
- `PATCH` para correções, `MINOR` para funcionalidades compatíveis, `MAJOR` para mudanças incompatíveis. Enquanto o front estiver em `0.y.z`, mudanças incompatíveis sobem o `MINOR`.
- A versão do front é independente da API e do design; quando uma mudança acompanha a API ou o design, a linha cita a versão deles (por exemplo, "listagem paginada, API 0.1.0").

## Docker

- `Dockerfile` multi-stage: `node:24-alpine` instala com o lockfile congelado e roda `pnpm build`; a imagem final é `nginx:1.29-alpine` só com `dist/angular-task-manager-web/browser`.
- `nginx.conf` é um template: na partida, o nginx troca `${API_URL}` pelo valor da variável (padrão `http://host.docker.internal:5186`). Se o host do `API_URL` não resolver, o nginx não sobe, em vez de subir com o proxy quebrado.
- Rotas da aplicação caem no `index.html` (fallback de SPA). Arquivos estáticos inexistentes dão 404.
- JS e CSS com hash no nome têm cache de um ano (`immutable`); `index.html`, traduções e o resto usam `no-cache`.
- A imagem não é publicada em registro: a CI só garante que ela compila e responde. O Docker Compose do PostgreSQL permanece no **repositório da API**.

## Segurança e qualidade

- Menor nível possível de permissões no `GITHUB_TOKEN`.
- Não publicar credenciais nos artefatos, logs ou bundle Angular.
- Bloquear merge quando verificações mandatórias falharem.
- Versionar `pnpm-lock.yaml` e instalar com lockfile congelado em CI.
- Só marcar uma suíte como verificada quando ela realmente executar testes.
