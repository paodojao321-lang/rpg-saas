# Progresso

## Sprint 1 — fundação e tela inicial

**Data:** 2026-12-05  
**Escopo:** inicializar a aplicação Next.js/TypeScript, apresentação inicial responsiva, navegação de campanhas e configuração de testes.

### Estado revisado

No início da sprint, a pasta continha apenas `AGENTS.md` e documentação inicial; não havia código, `package.json`, lockfile, scripts npm, migrações ou configuração Supabase. Node.js não estava disponível no `PATH`; foi instalado Node.js LTS 26.14.0 e npm 11.21.3 com `winget`, e o `PATH` do shell foi atualizado temporariamente para esta validação. Foi criado o esqueleto e as verificações abaixo foram executadas.

### Entregas

- Criada aplicação Next.js App Router com TypeScript `strict`, Tailwind CSS e Zod.
- Criadas páginas responsivas `/` e `/campanhas` com navegação mínima e conteúdo em português.
- Definida a organização inicial `src/app/` e `src/modules/campaigns/domain/`, com schema Zod e teste unitário.
- Configurados scripts para desenvolvimento, build, lint, checagem de tipos, Vitest e Playwright; incluídos testes de navegação e viewport móvel.
- Criado `package-lock.json` para reproduzir a instalação npm e instalado Chromium do Playwright.
- Atualizados `docs/arquitetura.md` e este registro com a estrutura real e o estado da sprint.

### Verificações executadas

- Inspeção dos arquivos antes de iniciar: não havia aplicação nem arquivos de configuração; `AGENTS.md` e documentos existentes foram preservados.
- `winget install --id OpenJS.NodeJS.LTS --exact --accept-package-agreements --accept-source-agreements`: instalado Node.js LTS `v26.14.0` (npm `11.21.3`). O terminal da execução não atualizou o `PATH`; verificações foram invocadas via `C:\Program Files\nodejs\npm.cmd` e prepend temporário do diretório ao `PATH` do processo. Em um terminal VS Code recém-aberto, `node`/`npm` devem estar diretamente disponíveis.
- Leitura da documentação oficial do Next.js e Playwright para orientar os comandos de configuração; consulta oficial de instalação do Next indica Node.js mínimo 20.9.
- `npm install`: executado; dependências instaladas, `package-lock.json` criado e auditoria reportou zero vulnerabilidades.
- `node node_modules/playwright/cli.js install chromium` (via caminho explícito do Node): Chromium e dependências de execução baixados.
- `npm run lint`: passou após substituir `FlatCompat` por configurações flat nativas do Next.js.
- `npm run typecheck`: passou (`tsc --noEmit`); foi executado sem build concorrente para evitar disputa temporária pelos tipos gerados em `.next`.
- `npm test`: passou, 1 arquivo/2 testes.
- `npm run test:e2e`: passou, 4 testes em Chromium desktop e mobile; inclui navegação da home para `/campanhas`, viewport de 375 px e ausência de overflow horizontal. O Playwright iniciou o `npm run dev` configurado e abriu a aplicação localmente.
- `npm run build`: passou; rotas `/` e `/campanhas` geradas estaticamente.
- Conferência final da árvore dos arquivos adicionados: executada.

### Verificações bloqueadas / não executadas

- Nenhuma das verificações de aceite permaneceu bloqueada após a instalação de Node.js e do navegador.
- Observação da primeira execução: lint falhou por incompatibilidade do `FlatCompat` com a configuração instalada e Playwright apontou origem local não permitida; o lint foi trocado para os presets flat do `eslint-config-next` e `127.0.0.1` foi incluído em `allowedDevOrigins` para o servidor de teste. As execuções finais acima passaram. Avisos do Node sobre `NO_COLOR`/`FORCE_COLOR` durante Playwright não afetaram os resultados.
- Migrações e integração Supabase: não implementadas nesta sprint; não há projeto Supabase nem configuração local.

### Pendências e próximo passo

- Para uso local pelo usuário, abrir um terminal integrado novo (para carregar o Node instalado) e executar `npm install`, `npx playwright install chromium` (uma vez), `npm run dev`; abrir `http://localhost:3000`.
- Próxima sprint: definir e implementar persistência/autenticação para campanhas em ambiente local ou de teste, relendo `AGENTS.md`, `docs/arquitetura.md` e este arquivo antes de começar.

## Sprint 1 — validação reproduzida no destino confirmado

A implementação foi recuperada de `C:\Users\joaol\.copilot\chats\8d4d92c8-3e65-4777-858a-f85d1e0d5dc1` para `C:\Users\joaol\Projects\rpg-saas`. O diretório de trabalho e a raiz Git foram confirmados no destino. A origem foi preservada; não foram copiados `node_modules`, `.next`, `test-results`, `tsconfig.tsbuildinfo`, nem metadados ou arquivos de ambiente reais. O destino estava vazio, recebeu somente fontes, configurações, lockfile, documentação e testes, e foi inicializado como repositório Git.

### Validação observada em 2026-12-05

- Node `v26.14.0`; npm `11.21.3` (PowerShell executou `npm.cmd`).
- `npm.cmd ci`: passou; 464 pacotes instalados, 0 vulnerabilidades.
- `npm.cmd run lint`: passou.
- `npm.cmd run typecheck`: passou.
- `npm.cmd test`: passou (1 arquivo, 2 testes na rodada da Sprint 1).
- `npm.cmd run build`: passou; rotas `/` e `/campanhas` geradas.
- `npm.cmd run test:e2e`: primeira execução falhou porque o seletor textual do `h1` não era estável com `<br>` responsivo; teste ajustado para heading semântico e links por destino. Reexecução: 4/4 passaram em Chromium desktop e Pixel 7 mobile. A navegação para `/campanhas` foi exercitada em ambos, e o viewport 375 px não apresentou overflow horizontal.
- Nenhum Chromium adicional foi necessário: o navegador estava disponível após `npm ci`.

A verificação anterior relatada no histórico da sessão era feita em outra pasta; ela não é usada como prova desta rodada. `git status --short` no destino apresenta os arquivos importados como não rastreados, pois o repositório foi recém-inicializado e ainda não tem commit.

## Sprint 2 — contas e campanhas privadas

**Estado:** implementação local concluída; integração com Supabase real pendente de configuração.

- Adicionados clientes SSR Supabase com refresh de cookies via `proxy.ts`, ações de cadastro/login/logout, formulário `/entrar`, listagem/criação de campanhas e migration `supabase/migrations/202612050001_accounts_private_campaigns.sql`.
- A migration relaciona campanhas a `auth.users`, associa participantes com papéis e aplica RLS: leitura apenas pelo proprietário/membro, criação com proprietário autenticado e gestão reservada ao proprietário.
- Adicionados testes unitários locais às funções de política de domínio (não substituem execução das políticas no PostgreSQL).
- Dependências adicionadas: `@supabase/ssr` e `@supabase/supabase-js`; lockfile atualizado. `.env.example` documenta apenas `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`, sem valores reais.
- Verificações executadas no destino: `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test` (2 arquivos/4 testes), `npm.cmd run build` e `npm.cmd run test:e2e` (4 testes desktop/mobile): todas passaram.
- Integração simulada/local: regras de acesso puras e navegação renderizada sem serviço configurado. Integração real não verificada: não há URL/chave Supabase nem CLI/instância local configurada. Para concluir, configurar projeto de desenvolvimento Supabase, aplicar a migration nele e validar cadastro, login, isolamento entre dois usuários e RLS via API.
- Próximo passo: continuar Sprint 3 (fichas versionadas, rolagens e motor de jogo) mantendo a mesma separação entre testes determinísticos e serviços reais.

## Motor de fichas e rolagens (Sprint 3)

**Estado:** domínio e persistência implementados; migration não aplicada a banco real.

- Adicionados schemas Zod para snapshot de ficha, funções server-side para salvar uma versão imutável e registrar rolagens; novas tabelas de personagens, versões e rolagens com RLS de campanha na migration `202612050002_versioned_sheets_and_rolls.sql`.
- Motor aceita notação simples `NdM +/- modificador`, com limites (até 100 dados, faces até 1000, modificador até 10000), cálculo no servidor com `node:crypto` e RNG injetável somente para testes determinísticos; críticos unitários naturais são identificados.
- `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test` (4 arquivos/9 testes) e `npm.cmd run build`: passaram.
- Não houve migration aplicada nem teste de persistência/RLS contra Supabase; depende da configuração de serviço registrada na Sprint 2. Conflitos simultâneos de versões são recusados pela chave única e pedem recarregamento; uma operação transacional RPC poderá ser necessária se o uso concorrente de uma mesma ficha virar requisito.
- Próximo: Sprint 4 — sessões solo retomáveis e interface de mestre IA com provider substituível; usar apenas simulação local até existir configuração OpenAI/Supabase.

## Sprint 4 — campanha solo e retomada

**Estado:** núcleo local implementado; narrativa é simulada; serviços reais pendentes.

- Criadas tabelas duráveis `solo_sessions` e `solo_session_turns` com sequência única e RLS para o jogador proprietário.
- Server Actions autenticam o jogador, carregam turnos recentes, guardam cada ação e narram por uma interface de provider; falha do provider preserva a ação e deixa a sessão retomável.
- O provider local determinístico está explicitamente rotulado como desenvolvimento. Selecionar `AI_PROVIDER=openai` falha de forma segura e não faz chamada externa: modelo, chave e aprovação para uso/custo ainda não configurados.
- Testes locais: lint e typecheck passaram; Vitest 5 arquivos/10 testes passou; build passou. Não foi possível testar retomada contra banco nem continuidade com modelo real porque Supabase/OpenAI não estão configurados.
- Próxima sprint: Sprint 5 — RPG Studio e mundos versionados.

## Sprint 5 — RPG Studio e mundos versionados

**Estado:** schema e armazenamento versionado especificados; UI completa e persistência real pendentes.

- Criado schema Zod do snapshot de mundo (premissa, tom, locais e facções) com limites de tamanho/quantidade e utilitário de progressão de versão.
- Criadas tabelas `worlds`/`world_versions` com RLS do proprietário e snapshots append-only para usuários autenticados.
- Lint, typecheck e Vitest (6 arquivos/12 testes) passaram.
- Não houve interface de edição nem aplicação da migration por falta de backend Supabase. Próximo: Sprint 6 — memória, segredos e conhecimento individual.

## Sprint 6 — memória, segredos e conhecimento individual

**Estado:** política de domínio e persistência RLS implementadas; integração de recuperação/migração ainda não executada.

- Schema limita conteúdo e define audiência `gm_only`, `character`, `party` ou `public`, personagem opcional e janela de turnos.
- Filtro local nega memória fora da janela, segredos de personagem a outros jogadores e segredos de mestre a jogadores. Migration `202612050005_scoped_narrative_memory.sql` aplica defesa RLS e restringe gravação a mestre/dono.
- Lint, typecheck e Vitest (7 arquivos/14 testes) passaram. Testes são funções puras; não substituem auditoria do plano SQL/RLS em Postgres.
- Próximo: Sprint 7 — importação e pesquisa com fontes; Storage e OCR externos continuam condicionados ao Supabase.

## Sprint 7 — importação e pesquisa com fontes

**Estado:** contratos, schema de fila e busca de trechos versionados; upload/OCR/worker real pendente.

- Schemas limitam importação a PDF/TXT/Markdown até 20 MiB, definem citação (título, locator, trecho e página) e escopo de busca por audiência.
- Migration adiciona jobs e fontes com tsvector português/gin e policies de campanha. Nenhuma extração de arquivo foi simulada como concluída; Storage, antivírus/OCR e worker dependem de Supabase configurado e implementação de processo.
- Lint, typecheck e Vitest (8 arquivos/16 testes) passaram.
- Próximo: Sprint 8 — multiplayer com mestre humano.

## Sprint 8 — multiplayer com mestre humano

**Estado:** modelo de eventos, domínio e policies implementados; transporte e teste real pendentes.

- Criada trilha persistente idempotente `campaign_events` com audiência party/GM, validação de payload e RLS por membro; canal privado Realtime usa tópico `campaign:<uuid>` e transporta somente notificações/IDs, não o estado autoritativo.
- Regras de domínio impedem jogador de publicar narração/alteração de estado do mestre e recusam usuário fora da campanha.
- Corrigido risco de recursão entre policies `campaigns` e `campaign_members`: verificações agora usam funções `SECURITY DEFINER`, `search_path=''`, permissões revogadas de `public`/`anon` e grants mínimos a `authenticated`.
- Lint, typecheck e Vitest (9 arquivos/18 testes) passaram. Sem Supabase local configurado, nem migration nem canal Realtime foram exercitados contra serviço real.
- Próximo: Sprint 9 — drafts do mestre de IA aguardando aprovação explícita do mestre.

## Sprint 9 — multiplayer com IA e aprovação do mestre

**Estado:** máquina de aprovação e RLS implementadas; provider/multiplayer em serviço real pendentes.

- Rascunhos começam `pending`; transição para aprovado/rejeitado só pode ser feita uma vez por mestre. Jogadores só podem consultar registros aprovados.
- Migration `202612050008_ai_draft_approval.sql` persiste conteúdo, autor e auditoria de revisão e aplica RLS.
- Ajustadas funções auxiliares RLS: proprietário é participante e mestre da própria campanha, mesmo sem linha redundante em `campaign_members`.
- Lint, typecheck e Vitest (10 arquivos/20 testes) passaram. Nenhum modelo real foi chamado; geração automatizada depende de credencial/configuração e worker, e continua desativada.
- Próximo: Sprint 10 — mapas, tokens e mesa responsiva com modo textual.

## Sprint 10A — mapa privado da campanha

**Estado:** implementação local concluída; validação em Supabase real pendente.

- Criado o bucket privado `campaign-maps` (PNG/JPEG/WebP, até 8 MiB), a tabela `campaign_maps` e policies RLS para metadados e objetos, em `supabase/migrations/202612050009_private_campaign_maps.sql`.
- O servidor valida sessão, papel de mestre, MIME, tamanho e assinatura binária. O mapa só vira ativo após upload e registro confirmados; a troca é transacional, preserva o ativo anterior em caso de falha e permite retry da ativação.
- Adicionada a rota de mesa `/campanhas/[campaignId]`: membros autorizados consultam o mapa ativo sob RLS e recebem imagem por URL assinada temporária; mestres enviam mapas e podem ativar tanto o novo envio como versões existentes.
- Configurado limite de 9 MiB nas Server Actions para receber arquivos de até 8 MiB com envelope multipart.

### Verificações executadas

- `npm.cmd run lint`: passou; antes do ajuste de renderização apontou aviso de `<img>`, posteriormente trocado por `next/image` não otimizado para URL assinada.
- `npm.cmd run typecheck`: passou.
- `npm.cmd test`: primeira tentativa bloqueada pelo sandbox (`spawn EPERM` ao iniciar workers, sem testes executados); repetida fora do sandbox: passou, 11 arquivos e 23 testes.

### Verificações bloqueadas / integração real

- Supabase não está configurado no ambiente (`.env.example` contém somente nomes das variáveis). Não foi possível aplicar a migration nem comprovar o aceite em serviço real.
- Ainda executar em Supabase local/de teste: enviar e ativar imagem como mestre; ler após recarregar como membro; verificar que conta externa não seleciona metadados nem baixa o objeto; forçar falha/rollback de ativação e confirmar que o mapa anterior permanece; testar limites/MIME nas policies de Storage e RLS.

### Próximo cartão

- Sprint 10B — tokens e mesa responsiva com modo textual.
