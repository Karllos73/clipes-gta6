---
name: estilo-tiktok-ref
description: Estilo meme TikTok pedido em 27/11 (refs eugianko/lc_ludolfo) e como o teste foi montado
metadata:
  type: project
  modified: 2026-11-27T11:49:53.639Z
---

Pedido em 27/11 pelo Ruann: os próximos vídeos devem seguir o estilo de tiktok.com/@eugianko/video/7710649068686494983 e tiktok.com/@lc_ludolfo/video/7712209463050013972, usando efeitos sonoros e músicas em alta no TikTok.

As referências têm estas características:
- Edições curtas de 12 a 21s.
- Fundo preto 1080x1920, com o gameplay em faixa 16:9 no centro.
- Legenda no topo em fonte branca, no estilo nativo do TikTok, com emoji (por exemplo "eu achando que... 😭🙏").
- Cortes rápidos, flash branco e zoom punch no impacto.
- Áudio em alta, colocado pelo app.

Teste feito em 27/11: teste-estilo-tiktok.mp4 no prontos, com o helicóptero do alanzoka batendo na ponte (lote28/175051347). Montagem:
- Legenda no topo durante a aproximação.
- Na batida: flash branco, zoom punch e boom (SFX próprio em scratchpad/sfx).
- Whoosh no corte para a cam do alanzoka em close, com zoom lento.
- Legenda de palavra-chave "LOUCURA DEMAIS 💀".
- Crédito pequeno embaixo.
- O script do PIL que gera as legendas com emoji colorido (Noto Color Emoji) está em scratchpad/tt/cap.py.

Regras:
- (Atualizado no teste 2) Pode embutir música e meme. O Ruann assume o risco de claim.
- Sem tremida e sem congelar a imagem (ver [[layout-webcam-destaque]]).

Teste 2 (27/11, depois do feedback do Ruann): ele quer a cam aparecendo AO MESMO TEMPO que o gameplay (cam em cima 1080x681 em y300, jogo 1080x608 em y1000) e o zoom no rosto na hora do desfecho. Ele LIBEROU música e referências de meme ("qualquer coisa eu tiro depois"). Sons baixados no PC em clipes-gta6\musicas: ohno (Kreepa), curb (tema com risadas, 7,5s), vineboom e bruh. Script: scratchpad/tt/v2.sh. Usei o card "Directed by Robert B. Weide" no final.

27/11 9h25: o lote 38 (151-156) foi aprovado, mas o Ruann pediu para DIVERSIFICAR: cada vídeo com uma música e uma edição diferentes. Músicas virais que ele pediu: Chopin Nocturne No.2, QKThr (Aphex Twin), Blood (tema do Dexter), Where You At lullaby, Lacrimosa (Mozart), Intervallo II e Dragon Fly. Ficam em clipes-gta6\musicas (.webm). O lote 38 foi refeito com uma música por clipe: 151 Chopin (corta na batida), 152 lullaby, 153 Intervallo (filtro vintage até a batida), 154 Dexter (filtro dessaturado com vinheta e flash vermelho), 155 QKThr (vinheta e flash verde) e 156 Lacrimosa (preto e branco no desfecho). Script: scratchpad/tt/lote38b.py (opções mus/grade/flashc do tk.py).

Lote 39 (27/11 tarde, clipes 157-162, script tt/lote39.py): 157 Dragon Fly (drop ~17s da faixa casado com a batida), 158 lullaby + Curb/Weide, 159 QKThr, 160 Lacrimosa, 161 Dexter, 162 Intervallo. Tio Orochi (twitch.tv/tioorochitwitch, 1080p): a cam é pequena e muda de lugar por clipe. Corte o jogo em (0,0,1600,900) para não aparecer a cam duplicada.
Lote 40 (27/11 15h, clipes 163-168, tt/lote40.py): fontes alanzoka/Cellbit 24h quase esgotadas (8 de 25 já usados); Tio Orochi 7d rendeu bem. Pular rinha de galo (crueldade animal) e o parkour seminu do Cellbit.
Compilado 3 refeito no estilo novo em 27/11 (compilado3-gta6-streamers-v2.mp4, 9:49, script scratchpad/c3/seg.py, uma música por trecho).

**Why:** o Ruann quer um formato mais viral e meme, e o estilo antigo, sem efeitos, foi substituído.
**How to apply:** APROVADO em 27/11 9h ("ficou incrível, faz um lote nesse estilo"). Usar o formato do teste 2 em todos os lotes novos.
- Lote 42 (27/11): clipes 172-177, alanzoka (live de 27/11 já bem usada; muitos clipes eram missão com o menino/execução — pulados).
