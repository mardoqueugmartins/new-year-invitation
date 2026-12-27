# Convite de Ano Novo · Churrasco da Família Martins

Convite interativo (React + Vite) para o churrasco de Ano Novo ("churrasco sem churrasqueira": cada casal traz a sua parte pronta), em dourado e branco, com fogos, contagem regressiva e música.

Cada casal escolhe **1 carne, 1 acompanhamento, 1 sobremesa e 1 bebida** (suco ou refrigerante de 2 litros). Carne e acompanhamento devem servir 10 pessoas, durante 2 dias (`SERVES`). Carne, acompanhamento e sobremesa não se repetem: escolheu primeiro, garantiu. A bebida pode repetir.

Fluxo: convite → identificação da dupla → carne → acompanhamento → sobremesa → bebida → aviso → agradecimento (com a listinha em PDF).

Feito a partir do [convite de Natal](https://github.com/mardoqueugmartins/christimas-invitation): mesma estrutura, tema, cardápio e textos de Réveillon.

As respostas ficam salvas no servidor (`data/db.json`), por isso todos os convidados veem quem já confirmou e quais pratos já foram escolhidos.

## Rodar localmente

```bash
npm install
npm run dev          # http://localhost:5173  (painel: /#/painel, senha "reveillon" em dev)
```

## Produção

Precisa de Node 18+ (no cPanel: "Setup Node.js App", arquivo de inicialização `server/index.js`).

```bash
npm install
npm run build
ADMIN_KEY=uma-senha-forte PORT=3000 npm start
```

- `ADMIN_KEY`: senha do painel dos anfitriões em `/#/painel` (sem ela o painel fica desativado).
- `DATA_FILE` (opcional): caminho do arquivo de respostas. Padrão: `data/db.json`.
- No painel dá para ver todas as respostas e zerar a resposta de uma dupla.

## Deploy na Vercel

Na Vercel as respostas ficam no **Upstash Redis** (o disco das funções é temporário). A API é a mesma: `api/index.js` repassa `/api/*` para `server/api.js`, e `server/store.js` escolhe o Redis quando encontra as variáveis do Upstash.

1. `npx vercel login`
2. `npx vercel` na pasta do projeto (cria e vincula o projeto; aceite as opções detectadas).
3. No painel da Vercel: projeto → **Storage** → **Create Database** → **Upstash for Redis** → conectar ao projeto. Isso cria `KV_REST_API_URL` e `KV_REST_API_TOKEN` (ou `UPSTASH_REDIS_REST_URL`/`TOKEN`).
4. `npx vercel env add ADMIN_KEY production` (senha do painel `/#/painel`).
5. `npx vercel --prod`

Sem o Redis conectado, a API responde erro de propósito, para nenhuma resposta se perder.

## Personalizar

- Duplas, carnes (`MAIN_DISHES`), acompanhamentos (`SIDES`), sobremesas (`DESSERTS`), sucos (`JUICES`), refrigerantes (`SODAS`), data e endereço: `src/data/options.js`.
- Fotos: `public/images/pratos/`, `public/images/frutas/` (sucos) e `public/images/bebidas/` (refrigerantes 2L), com o nome `<id>.webp`. Créditos em `public/images/CREDITOS.md`.
  Todos os pratos usam ilustrações em SVG (`public/images/pratos/<id>.svg`), feitas para este projeto. As bebidas usam as fotos de `frutas/` e `bebidas/`. Para trocar por foto, salve `<id>.webp` e mude `art(...)` para `img(...)` em `src/data/options.js`.
- Contagem regressiva: `EVENT.startsAt` (início da festa) e `EVENT.midnight` (virada), em `src/data/options.js`.
- Data, horário e endereço: `EVENT` em `src/data/options.js` (usados no convite e no PDF da listinha).
- Música: por padrão é uma caixinha de música sintetizada (Auld Lang Syne e Ode à Alegria, ambas de domínio público).
  Para usar uma faixa própria, coloque `public/musica/reveillon.mp3`; ela toca em loop no lugar.
  A música começa ao tocar no envelope, porque navegadores bloqueiam áudio antes de uma interação.
