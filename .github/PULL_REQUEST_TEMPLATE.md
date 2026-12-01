# Pull Request

## 📌 Descrição

<!-- Descreva claramente o que esta PR faz. -->

---

## 🏷 Tipo de PR

- [ ] 🐛 Bugfix
- [ ] ✨ Feature
- [ ] ♻️ Refactor
- [ ] ⚡ Performance
- [ ] 🧪 Testes
- [ ] 📚 Documentação
- [ ] 🔧 Chore
- [ ] 🚨 Hotfix

---

## 🔗 Links relacionados

- Tela no design: <!-- ex.: designs/task-manager/telas/01-tarefas.html -->
- PR ou versão da API: <!-- se a mudança depende da API -->
- Issue:

---

## 🧠 Contexto

<!-- Qual problema esta PR resolve? Por que esta abordagem? -->

---

## 📋 Checklist

### Código

- [ ] Segue a estrutura feature-based (`core/`, `shared/ui/`, `features/<feature>/pages|components|data-access|models`, `layout/`)
- [ ] Componentes standalone, sem NgModules
- [ ] Imports com os aliases (`@core`, `@shared`, `@layout`, `@features`, `@environments`), sem `../`
- [ ] JSDoc nos componentes novos (resumo, comportamento e `@example`) e em cada `input()`/`output()`
- [ ] Chamadas HTTP só em `data-access/` com `HttpClient`, nunca direto no componente
- [ ] Signals para estado local e RxJS para fluxos HTTP
- [ ] Formulários com Reactive Forms tipados
- [ ] Tipos em `models/` coerentes com os DTOs da API
- [ ] Estados `loading`, `empty`, `error` e `success` tratados; nada de sucesso antes da resposta HTTP
- [ ] Erros `400`, `404` e `409` da API mostrados sem perder o que foi digitado
- [ ] Estilo com Tailwind e os tokens do design; SCSS só quando o Tailwind não resolver
- [ ] Nenhum texto fixo: tudo passa por chave do Transloco, com tradução em `pt-BR`, `en` e `es`
- [ ] Datas e números formatados pelo idioma ativo, não pelo `LOCALE_ID`
- [ ] Sem `console.log` ou código comentado desnecessário

### Qualidade

- [ ] `pnpm lint` (Oxlint)
- [ ] `pnpm format:check` (Oxfmt)
- [ ] `pnpm build`
- [ ] `pnpm test` (Vitest)
- [ ] `pnpm test:e2e` (Playwright), quando a mudança altera uma jornada
- [ ] Adicionei ou atualizei os testes da mudança
- [ ] Conferi no navegador, no desktop e em largura de celular
- [ ] Não marquei verificações que não rodei; registrei em Evidências o que ficou só para a CI

### Acessibilidade

- [ ] HTML semântico (`button`, `a`, `nav`, `main`...) e `aria-label` onde o texto não basta
- [ ] Tudo funciona só com o teclado, com foco visível
- [ ] Campos com `label` e erros associados ao campo
- [ ] Animações respeitam `prefers-reduced-motion`

### Documentação e versão

- [ ] `CHANGELOG.md` atualizado em `[Unreleased]` no grupo certo (`Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`), se a mudança afeta quem usa o site
- [ ] `README.md` e `README.en.md` atualizados juntos, se aplicável
- [ ] `docs/` atualizado, se aplicável

### Configuração (se aplicável)

- [ ] Nada secreto em arquivos do front-end ou em `environments/`
- [ ] Proxy ou URL da API documentados em `docs/configuracao.md`

---

## 📸 Evidências (se aplicável)

<!-- Prints ou vídeos antes/depois, e a saída resumida de testes. -->

| Antes | Depois |
| ----- | ------ |
|       |        |

---

## 🚀 Observações adicionais

<!-- Limitações, decisões pendentes ou passos pós-merge. -->
