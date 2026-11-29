# Guia de estilos de edição (a partir dos 5 Shorts de referência)

Referências baixadas em `clipes-gta6\ref-shorts\` (1080p, 60 fps):

| Short | Canal | Duração | Views | O que ensina |
|---|---|---|---|---|
| 4MMrdObsN0s (Agent00 cheat codes) | ClipMadeHim | 8 s | 3,3 mi | tela dividida 50/50, uma palavra por vez, *ação entre asteriscos* |
| sQYCrKsXWyM (Kai Cenat basquete) | ClipMadeHim | 10 s | 0,9 mi | mesma fórmula + batida que entra no acerto |
| nrf8gDfCNiY (Speed foge da polícia) | Skyftbl | 44 s | 5,8 mi | frase que se monta palavra por palavra, cores neon, final "busted" |
| eSf2aV47cTg (Speed e a Lucia) | Skyftbl | 24 s | 0,6 mi | emoji na legenda, final escurecido com comentário do editor + seta verde |
| Y_6J8SthWTw (Speed esperando o GTA 6) | Goofy Recaps | 38 s | 3,9 mi | recap em capítulos, título verde com brilho, círculo vermelho, palavra-chave colorida |

## O que todos fazem igual
- **Cam do streamer sempre em cima e grande** (40 a 50% da tela), jogo embaixo. Sem barra de crédito grossa; o crédito é um texto pequeno.
- **A legenda fica na emenda entre cam e jogo**, nunca no rodapé.
- **Uma palavra ou poucas palavras por vez**, maiúsculas, contorno preto grosso.
- **Ações viram legenda entre asteriscos**: `*CAUGHT*`, `*SHOOTS*`, `*LAUGHS*`, `*CRYING*`. É o que dá o tom de meme sem precisar de fala.
- **Uma palavra-chave colorida** por frase: dinheiro em verde, perigo/palavrão em vermelho, número/data em amarelo.
- **Zoom seco no jogo ou no rosto** no momento do impacto (punch-in de 1,2x a 1,3x, sem tremida e sem congelar, como você prefere).
- **Flash branco + whoosh** na virada ou no impacto.
- **Música por baixo o tempo todo**, baixa, e algo muda no clímax: a batida entra (Kai acerta a cesta e o phonk começa), ou a música corta e entra um boom grave.
- Final sem tela de despedida: o vídeo acaba na reação.

## Os 5 estilos do renderizador (`scripts\estilos.py`, exemplo `scripts\spec43.json`)

### 1. `split` (Palavra na Emenda), ref. ClipMadeHim
- Cam 1080x960 em cima, jogo 1080x960 embaixo, linha preta fina entre os dois.
- Legenda **Impact 104 branca**, uma palavra por vez na emenda, entra com pop. Ações em `*ASTERISCO*`, cor por significado.
- Efeitos: flash + whoosh + impact no clímax, punch-in no jogo, no final a **cam vai pra tela cheia** com push-in lento.
- Som: música boba de fundo (`monkeys.m4a`) que **corta seco no impacto**, e depois a batida phonk entra na reação (`metamorphosis.m4a`).
- Melhor para: quedas, batidas, fail rápido. Exemplo: clipe 178.

### 2. `neon` (Karaokê Neon), ref. Skyftbl
- Cam 1080x880 em cima, jogo embaixo.
- Legenda **Montserrat ExtraBold itálico 70**, a frase **se monta palavra por palavra**, cada frase numa cor neon com brilho (amarelo, rosa, verde, ciano).
- Final: **tela escurece**, a música corta, boom grave, e entra o **comentário do editor** em verde com seta (ex.: "O URSO VENCEU") + emoji 💀.
- Som: phonk por baixo (`murder.m4a`) com a batida caindo no grito.
- Melhor para: perseguição, animal, gritaria. Exemplo: clipe 179.

### 3. `story` (Recap com Título), ref. Goofy Recaps
- Fundo preto, **título de contexto em verde com brilho** no topo o vídeo inteiro (`*MISSÃO: ...*`), cam no meio, jogo embaixo.
- Legenda branca na emenda, frase montando, **uma palavra em vermelho/amarelo/verde**.
- **Círculo vermelho** desenhado em volta do detalhe importante (com som de caneta).
- Som: funk/beat baixo (`montagem.m4a`) com o drop no desfecho + "wow".
- Melhor para: missão, história, situação que precisa de contexto. Exemplo: clipe 180.

### 4. `goofy` (o estilo do clipe 144, mantido)
- Layout v3: barra de crédito, cam 1080x720, linha amarela, jogo, fundo borrado.
- Zoom no rosto antes do clímax, **uma palavra grande amarela** no impacto, cam em tela cheia no final.
- Som: riser antes, **vine boom** no impacto, **bruh** na reação.
- Melhor para: clipes curtos de 5 a 8 s com uma explosão ou susto. Exemplo: clipe 181.

### 5. `drop` (Batida no Impacto), ref. Kai Cenat basquete
- Layout invertido: **jogo em cima (1080x1060), cam embaixo**. Varia a cara do feed.
- Legenda **Bebas Neue 150 amarela**, uma palavra por vez, palavra-chave em vermelho.
- Silêncio de música até o impacto; no impacto **flash + punch-in + a batida phonk entra** (`murder.m4a`, drop aos 17 s).
- Melhor para: "prometeu e falhou", setup e consequência. Exemplo: clipe 182.

## Kit de sons (`clipes-gta6\sfx\` e `clipes-gta6\musicas\`)
- Edição: whoosh-1/2/3, impact-1/2, cinematic-deep-boom, cinematic-rumble-riser, riser-1, tech-camera-flash, marker-scribble, pop-1/2/3, reaction-cartoon-pop.
- Meme: vineboom, bruh, ohno, curb (final Curb), cc0-oof-voice, cc0-wow-voice, cc0-huh-voice, reaction-fail-trombone, reaction-crowd-laugh, cc0-vinyl-scratch, cc0-violin-sad, cc0-air-horn (raro).
- Músicas de edit (onde cai o drop): `metamorphosis.m4a` (10,8 s), `murder.m4a` (17,0 s), `montagem.m4a` (18,0 s), `monkeys.m4a` (bobinha, sem drop). As antigas (dexter, lacrimosa, chopin, dragonfly, lullaby...) continuam em `musicas`.
- Regra de volume: música entre -13 e -18 dB, efeitos entre -12 (whoosh) e -2 (boom); o renderizador normaliza o final em -14 LUFS.
- Densidade: 1 a 3 efeitos de meme por clipe, nunca o mesmo meme duas vezes no mesmo lote.

## Como variar entre clipes
1. Num lote de 5 a 6 clipes, usar **pelo menos 4 estilos diferentes** e nunca o mesmo estilo em clipes seguidos.
2. Alternar a posição da cam (em cima em `split/neon/story/goofy`, embaixo em `drop`).
3. Alternar a fonte (Impact, Montserrat itálico, Bebas) e a cor dominante (branco, neon, amarelo).
4. Alternar o final: cam em tela cheia, tela escurecida com comentário, drop de batida, corte seco.
5. Não repetir a mesma música em dois clipes seguidos.
6. Mantém sempre: cam do streamer em destaque, zoom sem tremer nem congelar, poucas palavras, hook/CTA só nos primeiros 3 s, 1080x1920.

## Como fazer um clipe novo
1. Baixar clipes num `loteNN`, olhar as folhas de contato e transcrever: `scripts\words.py loteNN\words.json loteNN\*.mp4` (venv com faster-whisper).
2. Copiar um item de `scripts\spec43.json`, trocar `style`, tempos, legendas, efeitos e músicas.
3. Rodar `python scripts\estilos.py scripts\specNN.json` (ou com os números no fim para só alguns).
