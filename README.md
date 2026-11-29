# clipes-gta6 (AnalogVice)

Material de trabalho do canal **AnalogVice**: cortes curtos de streamers jogando GTA VI, postados no TikTok, YouTube Shorts e Instagram Reels.

Comece por **[CONTEXTO.md](CONTEXTO.md)**: tem as regras, o estilo de edição aprovado, a parte técnica e a numeração atual.

## Estrutura

| Pasta / arquivo | O que tem |
|---|---|
| `CONTEXTO.md` | Resumo de tudo do projeto (fonte da verdade para outro projeto/IA) |
| `estilos-referencia.md` | Guia dos 5 estilos de edição (split, neon, story, goofy, drop) tirados dos Shorts de referência |
| `scripts/` | Renderizadores em Python + ffmpeg usados no PC (`C:\Users\Pichau\Downloads\clipes-gta6\scripts`) |
| `scripts/specs/` | Specs JSON de cada lote (entrada dos renderizadores) |
| `scripts/exemplos-ass/` | Exemplo de legenda/gancho em .ass |
| `scripts/transcricao/` | Transcrição em PT com faster-whisper |
| `legendas/` | Legendas/descrições prontas para postar, por lote |
| `compilados/` | Título, descrição e capítulos dos compilados horizontais do YouTube (1 a 4) |
| `plano/` | Plano inicial: pesquisa viral, rotina de 2h, monetização, lista de easter eggs |
| `tendencias/` | Listas diárias do "Caçador de tendências GTA 6" |
| `perfil/` | Bio do canal |
| `memoria/` | Cópia bruta das notas de memória do projeto no Claude (28/11/2026) |
| `web/` | Esboço do front-end do painel (Vite + React). Veja `web/README.md` |

## O que NÃO está aqui
Vídeos (.mp4), partes .bin, músicas, efeitos sonoros, miniaturas e o modelo whisper. São pesados e/ou de terceiros, e ficam só no PC (`Downloads\clipes-gta6`). O `.gitignore` bloqueia esses arquivos.
