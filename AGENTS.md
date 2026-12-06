# Instruções do repositório

## Contexto do produto

Este repositório implementa um SaaS web de RPG de mesa com campanhas solo e multiplayer, mestre humano ou IA, mundos personalizáveis e RPG Studio. A interface e a documentação do produto devem ser escritas em português brasileiro, salvo quando convenções técnicas ou APIs exigirem outro idioma.

## Arquitetura acordada

- Use um monólito modular em TypeScript com Next.js App Router, React, Tailwind CSS e Zod.
- Use PostgreSQL com Supabase Auth, Storage privado e políticas RLS. Modele identidade e permissões com relações; use JSONB validado para campos configuráveis e migrações SQL versionadas.
- Ao implementar multiplayer, use Supabase Realtime com canais privados. PostgreSQL é a fonte persistente do estado da campanha e do histórico.
- Integre OpenAI apenas no servidor, por uma interface de provedor. Execute IA, importações e outras operações demoradas como tarefas persistidas no PostgreSQL, processadas por um processo Node.js.
- O servidor valida regras e permissões; a IA pode sugerir mudanças, mas não as autoriza. Preserve a agência do jogador e peça aprovação quando a mudança exigir autorização. Em mesas com mestre humano assistido, o mestre aprova a narração antes de ela ser apresentada aos jogadores.
- Antes de recuperar contexto para IA, filtre por acesso, audiência e período narrativo. Proteja segredos e conhecimento individual em arquivos, resumos, resultados de busca e eventos em tempo real.
- Nunca registre chaves nem dados privados em código, logs ou documentação. Use `.env.example` apenas com nomes de variáveis e valores fictícios; segredos reais ficam fora do controle de versão.

## Processo de trabalho por sprint

1. Leia `AGENTS.md`, `docs/arquitetura.md` e `docs/progresso.md` no início de cada sprint.
2. Revise o estado atual do repositório antes de alterar arquivos; preserve código, dados e instruções existentes.
3. Implemente somente a entrega solicitada, seguindo a arquitetura acordada e mantendo limites claros entre módulos.
4. Execute verificações adequadas ao projeto e às configurações disponíveis. Priorize o fluxo real. Não afirme que algo foi validado se não foi executado.
5. Atualize `docs/progresso.md` com a entrega, comandos executados e resultados, verificações bloqueadas, pendências e próximo passo.
6. Separe explicitamente verificações executadas de verificações bloqueadas. Registre a causa de cada bloqueio e como liberá-lo, sem expor segredos.

## Segurança e operações

- Faça autorização no servidor e aplique RLS como defesa adicional. Não confie em autorização feita apenas no cliente.
- Minimize e segregue contexto narrativo por campanha, participante, audiência e marco temporal antes de enviar conteúdo a modelos, gerar resumos ou indexar/pesquisar.
- Mantenha migrações SQL versionadas e revisáveis; não altere dados de produção por conveniência.
- Peça autorização explícita antes de publicar, contratar serviços pagos, alterar recursos de produção ou excluir dados importantes. Prefira serviços locais e ambientes de teste quando disponíveis.

## Comandos no terminal integrado do VS Code

Abra o terminal integrado em **Terminal > Novo Terminal** (atalho padrão: ``Ctrl+` ``) na raiz do repositório. Requer Node.js 22+ LTS e npm (Next.js requer pelo menos 20.9; Playwright documenta as linhas 22, 24 e 26). Os comandos abaixo só se aplicam depois que os arquivos de projeto e scripts correspondentes existirem:

```powershell
# Instalar dependências conforme o lockfile presente:
npm install                 # package-lock.json
pnpm install                # pnpm-lock.yaml (se pnpm estiver instalado)
yarn install                # yarn.lock

# Comandos típicos, se definidos em package.json:
npm run dev                 # servidor Next.js local
npm run build               # build de produção local
npm run lint                # lint
npm run typecheck           # verificação de tipos, se houver script
npm test                    # testes, se houver script
```

Use apenas o gerenciador indicado pelo lockfile existente e confirme os scripts em `package.json` antes de executar. Não execute comandos que publiquem, migrem produção ou removam dados sem a autorização exigida.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
