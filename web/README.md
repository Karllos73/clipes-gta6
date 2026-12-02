# Painel AnalogVice (esboço do front-end)

Painel de uso pessoal para procurar, editar, revisar e postar os clipes de GTA VI no TikTok, YouTube Shorts e Instagram Reels. Só o Ruann usa, então não tem cadastro nem login.

Fica no ar na Vercel. Os dados (fontes, fila, revisão, agenda, streamers) ficam salvos num JSON privado no Vercel Blob e tudo pede a senha do painel.

## Como rodar

```bash
cd web
npm install
npm run dev      # abre em http://localhost:5173, senha "local"
npm run build    # confere tipos e gera dist/
```

No `npm run dev` a API roda junto e guarda os dados em `web/.dados-local.json` (fora do git).

## Como funciona

- `api/login.ts`: confere a senha (`PAINEL_SENHA`) e devolve um token.
- `api/estado.ts`: `GET` devolve o estado inteiro, `POST` recebe uma ação (`shared/tipos.ts`, tipo `Acao`) e devolve o estado novo.
- `api/_lib/estado.ts`: estado inicial e as regras de cada ação.
- `api/_lib/armazem.ts`: lê e grava o JSON no Vercel Blob (ou no arquivo local), com proteção contra duas escritas ao mesmo tempo.

- `api/buscar.ts`: busca clipes de GTA VI na Twitch (botão e cron diário).
- `api/pc.ts`: conversa com o programa do PC (`scripts/agente_pc.py`), que baixa, renderiza e sobe o vídeo; `api/video.ts` dá o link temporário para assistir na Revisão.

Variáveis na Vercel: `PC_TOKEN`, `CRON_SECRET`, `TWITCH_CLIENT_ID`, `TWITCH_CLIENT_SECRET`, `PAINEL_SENHA` e `BLOB_READ_WRITE_TOKEN` (criada ao ligar o Blob ao projeto). `GITHUB_TOKEN` (token fine-grained só do repositório, permissão Actions: leitura e escrita) deixa a Vercel disparar o download na nuvem: de hora em hora, ao abrir o painel e quando um clipe entra na fila.

## Telas

| Tela | O que faz |
|---|---|
| Painel | Resumo do dia: alertas, views, clipes esperando revisão, linha de produção, próximos posts e tendências |
| Buscar VODs | Clipes novos dos streamers (Twitch/Kick) com filtro de 1080p, alertas (cutscene, spoiler, nudez) e envio para o PC baixar; campo para colar link do Google Drive |
| Fila de edição | Kanban baixado → transcrevendo → renderizando → em revisão, com o estilo de cada clipe (split, neon, story, goofy, drop) |
| Revisão | Prévia 9:16, checklist de qualidade obrigatório, legenda do post, aprovar ou pedir para refazer |
| Agenda e posts | Semana por rede, estado de cada post (agendado, postado, manual, falhou) |
| Tendências | Lista do Caçador de tendências, streamers que mais rendem e estratégias de outras contas |
| Compilados | Monta o próximo compilado horizontal do YouTube com capítulos e créditos |
| Ajustes | Numeração, pasta do PC e streamers acompanhados (posição da cam) |

## Stack

Vite + React + TypeScript, CSS puro (`src/estilo.css`) com a identidade synthwave do canal. Navegação por `#hash`, sem roteador. API em Vercel Functions (`api/`), dados no Vercel Blob.
