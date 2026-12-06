# Arquitetura

## Objetivo e estado

Este documento registra a arquitetura acordada para o SaaS de RPG de mesa: campanhas solo e multiplayer, mestre humano ou IA, mundos personalizáveis e RPG Studio. O esqueleto da Sprint 1 implementa Next.js App Router, TypeScript estrito, React, Tailwind CSS, Zod e configuração inicial de Vitest e Playwright. Persistência, autenticação e funcionalidades reais de campanha ainda não foram implementadas.

## Visão geral

Adotar um monólito modular em TypeScript com Next.js App Router, React e Tailwind CSS. Validar entradas e formatos configuráveis com Zod. A organização inicial separa rotas e layout em `src/app/` dos domínios em `src/modules/`; a primeira fronteira criada é `src/modules/campaigns/domain/` para tipos e esquemas de campanha. Novos módulos devem ser criados conforme necessários, sem camadas genéricas prematuras.

### Interface e validação inicial

A rota `/` contém a apresentação responsiva e navegação básica. A rota `/campanhas` é um ponto de entrada com estado vazio, sem persistência ou autenticação nesta sprint. O schema inicial de campanha valida nome e modo (`solo`/`multiplayer`) em `src/modules/campaigns/domain/`.

Vitest é o runner unitário; Playwright cobre navegação inicial em Chromium desktop e móvel. As configurações e scripts estão na raiz. O servidor deve rodar em versão Node compatível com a versão Next declarada no `package.json`; instalar o navegador Playwright necessário após instalar as dependências.

## Persistência e identidade

- PostgreSQL é a fonte persistente do estado da campanha e do histórico narrativo.
- Supabase Auth fornece identidade; tabelas relacionais representam associações, papéis e permissões.
- Aplicar políticas RLS como defesa adicional e validar autorização também no servidor.
- Manter Supabase Storage privado por padrão, com políticas e URLs de acesso controladas pelo servidor.
- Usar colunas JSONB apenas para campos configuráveis, validar na fronteira com Zod e manter os dados relacionais de identidade/permissões normalizados.
- Versionar migrações SQL no repositório e revisá-las antes de aplicar. Usar ambiente local/de teste durante o desenvolvimento.

## Multiplayer e eventos

Quando o multiplayer entrar no escopo, usar Supabase Realtime com canais privados e autorização por campanha/participante. Eventos em tempo real são transporte e não substituem a persistência: gravar estado e histórico no PostgreSQL. Aplicar as mesmas regras de audiência e conhecimento individual aos eventos e aos dados consultados.

## IA e tarefas demoradas

- Chamar OpenAI somente no servidor, por uma interface de provedor que permita substituir ou testar a implementação.
- Persistir tarefas demoradas no PostgreSQL e processá-las por um processo Node.js; incluir IA, importações e operações similares.
- Tratar respostas do modelo como propostas não confiáveis. O servidor verifica regras e permissões e decide quais ações são válidas.
- Preservar agência do jogador e solicitar aprovação humana sempre que a mudança exigir autorização. Em modo de mestre humano assistido, a narração só aparece aos jogadores após aprovação do mestre.
- Filtrar acesso, audiência e período narrativo antes de recuperar contexto para IA. Não permitir vazamento indireto de segredos ou conhecimento individual por arquivos, resumos, resultados de busca ou eventos.

## Segurança e configuração

Não incluir chaves ou dados privados em código, logs, exemplos ou documentação. Se houver configuração de ambiente, documentar somente nomes de variáveis e valores fictícios em `.env.example`; manter segredos reais fora do controle de versão. Usar serviços locais ou ambientes de teste sempre que disponíveis. Publicação, serviços pagos, alterações em produção e exclusão de dados importantes exigem autorização explícita.

## Fluxo de desenvolvimento

A cada sprint, ler `AGENTS.md`, este documento e `docs/progresso.md`; revisar o estado do repositório; implementar a entrega solicitada; executar verificações possíveis; e registrar comandos, resultados, verificações bloqueadas, pendências e próximo passo em `docs/progresso.md`. Priorizar a validação do fluxo real com as configurações disponíveis e não confundir verificações não executadas com sucesso.

## Contas, campanhas e autorização (Sprint 2)

A Sprint 2 adiciona Supabase Auth via `@supabase/ssr` e a convenção `proxy.ts` do Next.js 16 para atualizar cookies da sessão. O Proxy serve somente à atualização/otimização da sessão; rotas e ações verificam o usuário no servidor e PostgreSQL RLS é a fronteira final dos dados.

A migration versionada em `supabase/migrations/202612050001_accounts_private_campaigns.sql` cria `campaigns` com `owner_id` relacionado a `auth.users` e `campaign_members` com papéis relacionais. Não há campanhas públicas por padrão. Proprietário e participantes podem ler; só o proprietário cria/atualiza/apaga campanhas e administra associação. Operações administrativas posteriores devem continuar checando papel no servidor e no banco.

A conexão usa `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`; o client key é público por desenho, protegido pelas políticas RLS, e nenhuma service-role key pode ir ao navegador. Sem configuração, o app não finge login: `/campanhas` mostra que o serviço precisa ser configurado e `/entrar` explica o bloqueio. Testes unitários das funções de domínio são simulações locais, não provam execução de RLS; a integração real exige aplicar a migration e testar com pelo menos dois usuários em Supabase local/de teste.

## Fichas e motor de regras (Sprint 3)

`character_sheet_versions` registra snapshots imutáveis (uma linha por personagem/versão), validados por Zod na fronteira da aplicação; `characters` mantém a identidade/participação relacional e `campaign_rolls` mantém resultado persistente. As tabelas recebem políticas RLS alinhadas à associação à campanha. A tabela de versões tem apenas política de leitura e inserção, sem políticas de update/delete para usuários autenticados.

O motor de dados é uma função pura para a regra, com fonte de aleatoriedade segura no servidor (`node:crypto`) e injeção de RNG apenas para teste reprodutível. Entrada aceita somente a gramática simples e é limitada para evitar cargas excessivas. Ele não confia em resultados calculados pelo cliente; a ação reexecuta a rolagem e persiste resultado/expressão pelo client Supabase com sessão e RLS.

## Sessões solo e narrativa (Sprint 4)

Sessões e turnos são persistidos em tabelas independentes e protegidos por RLS para o usuário dono; o fluxo usa o histórico recente, respeitando um limite de 20 turnos por chamada. Cada ação do jogador é persistida antes da geração narrativa, para permitir retomada mesmo quando o provider está indisponível.

`NarrativeProvider` separa implementação e domínio. O provider local determinístico é uma simulação, não IA. Chamadas externas nunca acontecem implicitamente: `AI_PROVIDER=openai` atualmente retorna indisponível até existir integração e configuração aprovadas. Não registrar segredos, contexto privado ou prompts em logs.

## RPG Studio e mundos (Sprint 5)

Mundos são conteúdo do proprietário e suas revisões ficam em `world_versions` como snapshots JSONB numerados, validados por Zod antes de persistir. RLS bloqueia acesso entre proprietários e não há política de atualização/remoção para snapshots. A publicação/compartilhamento será coberta pela Sprint 12 em modelo de leitura aprovado separado.

## Memória, segredos e conhecimento (Sprint 6)

Toda memória tem campanha, audiência, janela narrativa e, quando for individual, personagem relacional. Aplicar filtros de permissão, audiência e período antes de compor qualquer contexto para IA ou busca. A política TypeScript serve para tornar a regra testável, enquanto RLS é a barreira persistente; nunca confiar apenas no filtro de UI. A migration cobre leitura e inserção, e ainda precisa de teste adversarial em Supabase local com diferentes papéis.

## Importação e pesquisa (Sprint 7)

Arquivos devem ir a Storage privado com chave aleatória e metadados limitados; o navegador nunca grava diretamente em um bucket público. Jobs são duráveis e separados do request web. Trechos indexados guardam locator/página para citação, e pesquisa deve aplicar campanha/audiência antes de retornar resultados, não somente filtrar no cliente. O schema e índices SQL foram preparados; antivírus, parsing PDF, worker e Storage real ainda não foram executados.

## Eventos multiplayer (Sprint 8)

Histórico autoritativo fica em PostgreSQL; Realtime é apenas transporte/notificação. Cada evento tem chave idempotente, campanha, autor, tipo e audiência. Membros consultam eventos de party e mestres também veem GM-only; jogadores podem propor ações/rolagens e apenas mestres podem publicar narração/alteração de estado. Payloads de segredo não devem ser enviados por broadcast; clientes recebem IDs e buscam o registro pela API/RLS.

As funções `is_campaign_member` e `has_campaign_role` são `SECURITY DEFINER`, com `search_path` vazio e execução concedida apenas a `authenticated`, para interromper ciclos de RLS sem expor tabelas de membership. As policies de canais privados usam tópico com UUID validado. Auditoria em Supabase real ainda é necessária antes de habilitar multiplayer.

## IA assistida e aprovação (Sprint 9)

Conteúdo de modelo permanece proposta não confiável em `ai_narration_drafts`. A consulta dos participantes retorna somente `approved`; revisão é exclusiva do mestre/proprietário e registrada com ator/hora. O fluxo local testa transições, mas a migration e o isolamento de duas contas precisam ser verificadas em Postgres real antes de exibir drafts no multiplayer.

## Mapas privados de campanha (Sprint 10A)

Imagens ficam no bucket privado `campaign-maps`, limitadas a PNG/JPEG/WebP de até 8 MiB. O caminho é `<campaign_id>/<map_id>.<extensão>`; o servidor valida tamanho, MIME informado e assinatura binária antes do upload. O limite da Server Action é 9 MiB para acomodar o envelope multipart. O navegador não recebe credencial administrativa.

A migration `202612050009_private_campaign_maps.sql` cria `campaign_maps` com metadados relacionais e `is_active`; índice único parcial garante no máximo um mapa ativo por campanha. RLS permite leitura a membros, inclusão somente ao mestre e acesso aos objetos Storage por pasta/campanha (leitura a membros e inclusão a mestres). Não há política pública nem exclusão de imagens antigas neste cartão.

O mestre faz upload e cria o registro ainda inativo. A função `activate_campaign_map` verifica o papel e troca o ativo em uma única chamada transacional; exceção reverte a mudança, mantendo o mapa anterior. Se upload/registro falhar, o mapa anterior permanece e a operação pode ser refeita; se somente a ativação falhar, o registro enviado permanece inativo e a interface oferece retry. Mestres também podem selecionar versões previamente enviadas para reativar. A mesa carrega o registro via sessão/RLS e cria URL assinada de uma hora somente no servidor para membro autorizado. A URL é temporária e não torna o bucket público.
