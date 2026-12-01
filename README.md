<div align="center">
  <img src="docs/assets/task-manager-icon-animated.svg" width="110" alt="Task Manager" />

  # Task Manager — Web

  🇧🇷 **Português** · 🇺🇸 [English](README.en.md)

  Aplicação web para criar, acompanhar e arquivar tarefas com prioridade, prazo e status.
</div>

## Sobre

Front-end do Task Manager em Angular, consumindo a [API em ASP.NET Core](https://github.com/aqu1no1/dotnet-task-manager-api). A interface está em português, inglês e espanhol, com troca de idioma na hora. O usuário vê um resumo das tarefas na Home, filtra e busca na lista, cria e edita tarefas, muda o status pelo ciclo de vida e arquiva as concluídas. As regras de negócio ficam na API; a interface valida os campos para dar retorno rápido e mostra os erros `400`, `404` e `409` sem perder o que foi digitado.

**Tecnologias:** `Angular` · `TypeScript` · `Tailwind CSS` · `RxJS` · `Signals` · `Reactive Forms` · `Transloco` · `Vitest` · `Playwright` · `Oxlint` · `Oxfmt` · `PNPM` · `Docker`

> **Status:** projeto Angular criado, com Tailwind, os tokens do design e as rotas das telas; as telas são construídas seguindo o [roadmap](docs/roadmap.md) e as [issues](https://github.com/aqu1no1/angular-task-manager-web/issues).

## Demonstração

> Ainda não há demonstração: o GIF (`docs/assets/demo.gif`, com largura `680`) entra quando a primeira tela estiver pronta. Até lá, as telas estão no [design do Task Manager](https://github.com/aqu1no1/designs/tree/main/task-manager) e descritas em [Telas e fluxos](docs/diagramas/telas-e-fluxos.md).

## Como executar

```bash
pnpm install
pnpm start          # http://localhost:4200
```

> Precisa da [API](https://github.com/aqu1no1/dotnet-task-manager-api) rodando em `http://localhost:5186`; o proxy de desenvolvimento encaminha `/api` para ela. Os comandos de qualidade e testes estão em [Testes e comandos](docs/testes.md).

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
