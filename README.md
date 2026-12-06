# Limiar RPG Studio

Fundação de um SaaS web de RPG de mesa: campanhas solo e multiplayer, mestre humano ou IA, mundos personalizáveis e RPG Studio. Nesta Sprint 1 estão implementadas somente a apresentação inicial e a navegação de campanhas; não há autenticação, banco de dados ou gravação de campanhas.

## Pré-requisitos

- Node.js 22 ou superior em uma versão LTS suportada e npm. A documentação do Next.js exige no mínimo Node.js 20.9; Playwright documenta suporte às linhas 22, 24 e 26.
- VS Code com terminal integrado. No Windows, abra **Terminal > Novo Terminal** (atalho padrão: ``Ctrl+` ``) na pasta raiz do projeto.
- Acesso à internet durante a primeira instalação das dependências e do navegador do Playwright.

## Instalação e execução local

No terminal integrado, na raiz do repositório:

```powershell
npm install
npx playwright install chromium
npm run dev
```

Abra `http://localhost:3000`. A tela inicial está em `/`; a navegação **Campanhas** abre `/campanhas`.

## Verificações

```powershell
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run build
```

`npm test` executa os testes de domínio com Vitest. `npm run test:e2e` inicia o servidor local e valida navegação/viewport em Chromium desktop e móvel; a primeira execução requer o navegador instalado pelo comando acima. `npm run build` gera a aplicação para produção local; use `npm start` após o build para servi-la localmente.

## Organização atual

- `src/app/`: rotas App Router, layout e estilos globais.
- `src/modules/campaigns/domain/`: schema Zod e teste inicial do domínio de campanhas.
- `e2e/`: fluxos de navegador Playwright.
- `vitest.config.ts`, `playwright.config.ts` e `eslint.config.mjs`: configurações dos verificadores.

Use somente serviços e credenciais de desenvolvimento. Não adicione segredos ao repositório; `.env.example` contém apenas instrução sem valores secretos.
