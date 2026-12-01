<div align="center">
  <img src="docs/assets/task-manager-icon-animated.svg" width="110" alt="Task Manager" />

  # Task Manager — Web

  🇧🇷 [Português](README.md) · 🇺🇸 **English**

  Web app to create, track and archive tasks with priority, due date and status.
</div>

## About

Angular front end of Task Manager, consuming the [ASP.NET Core API](https://github.com/aqu1no1/dotnet-task-manager-api). The interface is in Portuguese, English and Spanish, switching language on the fly. Users see a task summary on the home page, filter and search the list, create and edit tasks, move them through the status lifecycle and archive completed ones. Business rules live in the API; the interface validates fields for quick feedback and shows `400`, `404` and `409` errors without losing what was typed.

**Stack:** `Angular` · `TypeScript` · `Tailwind CSS` · `RxJS` · `Signals` · `Reactive Forms` · `Transloco` · `Vitest` · `Playwright` · `Oxlint` · `Oxfmt` · `PNPM` · `Docker`

> **Status:** Angular project created, with Tailwind, the design tokens and the screen routes; the screens are built following the [roadmap](docs/roadmap.md) (pt-BR) and the [issues](https://github.com/aqu1no1/angular-task-manager-web/issues).

## Demo

> No demo yet: the GIF (`docs/assets/demo.gif`, `680` wide) comes with the first finished screen. Until then, the screens are in the [Task Manager design](https://github.com/aqu1no1/designs/tree/main/task-manager) and described in [Screens and flows](docs/diagramas/telas-e-fluxos.md) (pt-BR).

## Getting started

```bash
pnpm install
pnpm start          # http://localhost:4200
```

> Requires the [API](https://github.com/aqu1no1/dotnet-task-manager-api) running at `http://localhost:5186`; the development proxy forwards `/api` to it. Quality and test commands are in [Tests and commands](docs/testes.md) (pt-BR).

## Documentation

The pages in `docs/` are in Portuguese.

| Page | Contents |
| --- | --- |
| [Stack](docs/stack.md) | Technologies, the role of each one and what was left out |
| [Architecture](docs/arquitetura.md) | Feature-based folder structure, responsibilities and conventions |
| [i18n](docs/i18n.md) | Transloco, `pt-BR`, `en` and `es`, keys and translated errors |
| [Configuration](docs/configuracao.md) | Environment, API proxy and the HTTP contract used |
| [Tests and commands](docs/testes.md) | Vitest, Playwright, recommended cases and scripts |
| [CI and releases](docs/CI.md) | Pipeline, Docker, CHANGELOG and manual release |
| [Screens and flows](docs/diagramas/telas-e-fluxos.md) | Routes, design screens and interface states |
| [Roadmap](docs/roadmap.md) | Implementation order and success criteria |
| [Changelog](CHANGELOG.md) | Version history |

## References

- [Angular — Documentation](https://angular.dev/overview)
- [Tailwind CSS — Documentation](https://tailwindcss.com/docs)
- [Vitest — Documentation](https://vitest.dev/guide/)
- [Playwright — Documentation](https://playwright.dev/docs/intro)
- [Oxc (Oxlint and Oxfmt)](https://oxc.rs/docs/guide/introduction.html)
- [Task Manager design](https://github.com/aqu1no1/designs/tree/main/task-manager)
