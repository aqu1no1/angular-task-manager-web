# Roadmap

O plano é aprender Angular **escrevendo o código pessoalmente**, usando os documentos apenas como referência.

## Etapas

- [x] **1. Criar Angular + PNPM + Tailwind**: projeto, build, estilos globais e roteamento.
- [x] **1.1. Configurar Transloco**: `pt-BR`, `en` e `es`, loader, `LanguageService` e seletor de idioma (ver [i18n](i18n.md)).
- [ ] **2. Criar a feature `tasks`**: rota `/tasks` e `task-list` com dados simulados locais.
- [ ] **3. Criar componentes próprios**: `task-card` e um estado vazio com Tailwind.
- [x] **4. Criar `task-api`**: configurar `provideHttpClient()` e a chamada de listagem.
- [ ] **5. Conectar ao backend .NET**: alinhar URL/proxy e formatos dos DTOs.
- [ ] **6. Criar `task-form`**: Reactive Forms e validações de interface.
- [ ] **7. Adicionar Signals e filtros**: estado da tela, loading e feedback de erro.
- [ ] **8. Adicionar testes Vitest**: componente, formulário e serviço HTTP simulado.
- [ ] **9. Adicionar Playwright**: navegação e cadastro com API simulada.
- [x] **10. Configurar Oxlint e Oxfmt**: comandos e verificações em CI.
- [ ] **11. Adicionar Docker e CI**: build, quality, unit e E2E.
- [ ] **12. Documentar CHANGELOG e release manual**: validar pipeline antes de publicar.

## Critérios de sucesso inicial

- Frontend inicia localmente e navega para `/tasks`.
- Lista dados recebidos da API ou de mock identificado como tal.
- Formulário valida campos e apresenta erros compreensíveis.
- A aplicação funciona em teclado e telas pequenas.
- Pelo menos um teste útil de componente, um de HTTP e um E2E executam de fato.
- `pnpm lint`, `pnpm format:check`, `pnpm test` e `pnpm build` funcionam.
- Documentação indica como desenvolver e executar o frontend.

## O que deixar para depois

- NgRx, Nx, microfrontends, autenticação e estado global complexo.
- E2E full stack na CI antes de o backend estar estável.
- Componentes genéricos e wrappers desnecessários em `shared/ui/`.
- Publicação automática em produção.
