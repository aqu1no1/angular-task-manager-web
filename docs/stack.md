# Stack e decisões

## Stack escolhida

```text
Angular + TypeScript
├── Tailwind CSS
├── Angular Router
├── HttpClient
├── RxJS
├── Signals
├── Reactive Forms
├── Transloco (i18n: pt-BR, en, es)
├── Oxlint
├── Oxfmt
├── Vitest
├── Playwright
├── PNPM
├── Docker
└── GitHub Actions
```

| Tecnologia | Papel no projeto |
|---|---|
| Angular | Construir e coordenar a aplicação web. |
| TypeScript | Tipagem e lógica do frontend. |
| Tailwind CSS | Layout, responsividade e aparência dos componentes próprios. |
| Angular Router | Rotas e carregamento sob demanda das telas. |
| HttpClient | Cliente HTTP integrado ao Angular para consumir a API .NET. |
| RxJS | `Observable`s e composição de fluxos assíncronos, especialmente HTTP. |
| Signals | Estado reativo local, como filtros, seleção e carregamento. |
| Reactive Forms | Formulários tipados, validações e estado dos campos. |
| Transloco | Tradução em runtime para `pt-BR` (padrão), `en` e `es`, com troca de idioma sem recarregar. Detalhes em [i18n](i18n.md). |
| Oxlint | Verificações estáticas de código JS/TS. |
| Oxfmt | Formatação padronizada de arquivos. |
| Vitest | Testes unitários, de componentes e serviços. |
| Playwright | Testes E2E em navegador. |
| PNPM | Dependências e scripts. |
| Docker | Empacotamento e execução da aplicação web em container. |
| GitHub Actions | Qualidade automatizada, testes e publicação controlada. |

## Exclusões decididas

- **Não** usar Angular Material ou PrimeNG: componentes de UI serão criados com Angular + Tailwind.
- **Não** usar Axios: preferir `HttpClient`, que integra com DI, interceptors e testes HTTP do Angular.
- **Não** adicionar NgRx agora: usar Signals para estado local; considerar outra solução apenas se houver demanda real.
- **Não** usar o i18n nativo (`@angular/localize`): ele gera um build por idioma e exige reload para trocar; o Transloco troca na hora com um build só.
- **Não** misturar frontend e backend no mesmo repositório: `angular-task-manager-web` e `dotnet-task-manager-api` são independentes.

## Observações técnicas

- Um `Observable` de requisição HTTP não equivale a estado global; escolha RxJS ou Signals conforme o problema.
- Interfaces TypeScript descrevem formatos, mas **não validam a resposta HTTP em runtime**.
- As regras de negócio devem ser protegidas pela API; a UI pode validar campos para melhorar a experiência.
- Com componentes próprios, mantenha acessibilidade: labels, navegação por teclado, foco visível e estados de erro.
- Oxlint não substitui automaticamente todas as regras específicas do compilador e dos templates Angular. Utilize o build/compilador Angular na CI e avalie validações especializadas quando necessário.
- Configure Oxfmt para tratar templates Angular como Angular HTML, conforme o suporte da versão instalada.
