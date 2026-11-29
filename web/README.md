# Painel AnalogVice (esboço do front-end)

Painel de uso pessoal para procurar, editar, revisar e postar os clipes de GTA VI no TikTok, YouTube Shorts e Instagram Reels. Só o Ruann usa, então não tem cadastro nem login.

**Isto é só o esboço visual.** Todos os dados vêm de `src/dados.ts` (exemplos baseados nos lotes, tendências e regras reais do canal) e os botões ainda não falam com nenhum back-end.

## Como rodar

```bash
cd web
npm install
npm run dev      # abre em http://localhost:5173
npm run build    # confere tipos e gera dist/
```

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

Vite + React + TypeScript, CSS puro (`src/estilo.css`) com a identidade synthwave do canal. Navegação por `#hash`, sem roteador.
