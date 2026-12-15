<div align="center">
  <img src="docs/assets/task-manager-icon-animated.svg" width="110" alt="Task Manager" />

  # Task Manager — Web

  🇧🇷 **Português** · 🇺🇸 [English](README.en.md)

  Aplicação web para criar, acompanhar e arquivar tarefas com prioridade, prazo e status.
</div>

## Sobre

Front-end do Task Manager em Angular, consumindo a [API em ASP.NET Core](https://github.com/aqu1no1/dotnet-task-manager-api). A interface está em português, inglês e espanhol, com troca de idioma na hora. O usuário vê um resumo das tarefas na Home, filtra e busca na lista, cria e edita tarefas, muda o status pelo ciclo de vida e arquiva as concluídas. As regras de negócio ficam na API; a interface valida os campos para dar retorno rápido e mostra os erros `400`, `404` e `409` sem perder o que foi digitado.

**Tecnologias:** `Angular` · `TypeScript` · `Tailwind CSS` · `RxJS` · `Signals` · `Reactive Forms` · `Transloco` · `Vitest` · `Playwright` · `Oxlint` · `Oxfmt` · `PNPM` · `Docker`

> **Status:** versão `0.1.0`, com todas as telas do design 1.2.0, testes unitários e E2E, imagem Docker e release manual. O histórico está no [CHANGELOG](CHANGELOG.md).

## Demonstração

<div align="center">
  <img src="docs/assets/demo.gif" width="680" alt="Início, lista filtrada por status e busca, detalhe da tarefa concluída e arquivada" />
</div>

Gravado com dados simulados. As telas estão no [design do Task Manager](https://github.com/aqu1no1/designs/tree/main/task-manager) e descritas em [Telas e fluxos](docs/diagramas/telas-e-fluxos.md).

## Como executar

```bash
pnpm install
pnpm start          # http://localhost:4200
```

> Precisa da [API](https://github.com/aqu1no1/dotnet-task-manager-api) rodando em `http://localhost:5186`; o proxy de desenvolvimento encaminha `/api` para ela. Os comandos de qualidade e testes estão em [Testes e comandos](docs/testes.md).

### Com Docker

```bash
docker build -t angular-task-manager-web .
docker run --rm -p 8080:80 --add-host=host.docker.internal:host-gateway angular-task-manager-web
# http://localhost:8080
```

A imagem serve o build de produção com nginx e encaminha `/api` para `API_URL`, que por padrão é a API na máquina (`http://host.docker.internal:5186`). Para outra API, passe `-e API_URL=http://endereco:porta`. O `--add-host` só é necessário no Linux; o Docker Desktop já resolve `host.docker.internal`.

## Documentação

| Página | O que tem |
| --- | --- |
| [Stack](docs/stack.md) | Tecnologias, papel de cada uma e o que ficou de fora |
| [Arquitetura](docs/arquitetura.md) | Estrutura de pastas feature-based, responsabilidades e convenções |
| [i18n](docs/i18n.md) | Transloco, idiomas `pt-BR`, `en` e `es`, chaves e erros traduzidos |
| [Configuração](docs/configuracao.md) | Ambiente, proxy para a API e contrato HTTP consumido |
| [Testes e comandos](docs/testes.md) | Vitest, Playwright, casos recomendados e scripts |
| [CI e releases](docs/CI.md) | Pipeline, Docker, CHANGELOG e release manual |
| [Telas e fluxos](docs/diagramas/telas-e-fluxos.md) | Rotas, telas do design e estados da interface |
| [Roadmap](docs/roadmap.md) | Ordem de implementação e critérios de sucesso |
| [Changelog](CHANGELOG.md) | Histórico de versões |

## Referências

- [Angular — Documentação](https://angular.dev/overview)
- [Tailwind CSS — Documentação](https://tailwindcss.com/docs)
- [Vitest — Documentação](https://vitest.dev/guide/)
- [Playwright — Documentação](https://playwright.dev/docs/intro)
- [Oxc (Oxlint e Oxfmt)](https://oxc.rs/docs/guide/introduction.html)
- [Design do Task Manager](https://github.com/aqu1no1/designs/tree/main/task-manager)
