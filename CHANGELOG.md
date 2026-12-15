# Changelog

Todas as mudanças relevantes deste projeto serão documentadas neste arquivo.

O formato é baseado no [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/), e este projeto adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/spec/v2.0.0.html).

## [Unreleased]

### Added

- Documentação inicial: stack, estrutura de pastas, configuração e contrato da API, estratégia de testes, CI e releases, telas e fluxos, e roadmap.
- README em português e inglês e template de pull request.
- Aplicação Angular com as rotas `/`, `/tasks`, `/tasks/new`, `/tasks/archived`, `/tasks/:id` e página 404, ainda sem conteúdo, com as cores, fontes e ícone do design 1.2.0.
- Decisão de i18n com Transloco em `pt-BR`, `en` e `es`, documentada em `docs/i18n.md`.
- Interface em português (Brasil), inglês e espanhol, com o idioma do navegador escolhido na primeira visita e títulos das abas traduzidos.
- Menu lateral recolhido que abre ao passar o mouse ou com o foco do teclado, com Início, Tarefas, Arquivadas, Nova tarefa e o seletor de idioma, que troca os textos na hora e guarda a escolha.
- Página 404 com o link de volta para as tarefas.
- Lista de tarefas em `/tasks` com abas por status e contadores, busca, filtro de prioridade, "Somente atrasadas", ordenação e paginação. Os filtros ficam na URL, então recarregar ou compartilhar o link mantém a mesma visão.
- Estados de carregando, sem tarefas, sem resultado e erro com "Tentar novamente" na lista, e contadores de tarefas e arquivadas no menu lateral.
- Ações em cada linha da lista: Iniciar, Concluir ou Arquivar direto na linha e o menu "Mais ações" com o que o status permite. Cancelar e excluir pedem confirmação, e arquivar pode ser desfeito pelo aviso.
- Criação de tarefa em `/tasks/new` com título, descrição, prioridade e prazo no horário local, erros em cada campo, painel do ciclo de vida e confirmação antes de sair sem salvar.
- Detalhe em `/tasks/:id` com descrição, datas, etapas do ciclo de vida e só as ações que o status permite. Tarefas arquivadas ficam somente leitura, e um endereço sem tarefa mostra "Tarefa não encontrada".
- Edição da tarefa em um modal, pelo detalhe ou pelo menu da lista. Se a API recusar, o que foi digitado continua no formulário, e fechar com alterações pede confirmação.
- Tarefas arquivadas em `/tasks/archived`, da concluída mais recente para a mais antiga, com busca, paginação e Desarquivar.
- Início com saudação pelo horário, criação rápida, totais por status, visão geral, tarefas atrasadas, próximos prazos e a última concluída com Arquivar. Cada bloco carrega sozinho, então a falha de um não afeta os outros.
- Layout para celular e tablet. Abaixo de 1024 px, o menu vira um trilho só com ícones, a coluna Prioridade sai da tabela, as abas viram chips e os filtros extras ficam no botão Filtros. Abaixo de 640 px, aparecem a barra superior com o painel de navegação, os cards no lugar das tabelas, as ações principais fixas no rodapé e os modais em tela cheia. No celular, os botões têm alvos de toque de 44 px.

[unreleased]: https://github.com/aqu1no1/angular-task-manager-web/commits/main
