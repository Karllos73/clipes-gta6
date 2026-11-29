---
name: estilo-shorts-gringos
description: A partir de 24/11 o Ruann quer reciclar Shorts gringos de GTA 6 com legenda em PT, no estilo dos exemplos dele
metadata:
  type: feedback
---
Em 24/11/2026 (22h no horário dele) o Ruann mandou 3 Shorts de exemplo e pediu: "os próximos vídeos eu quero que seja nesse estilo, vamos usar o planejamento de reciclar vídeos gringos, mas legendá-los em português".
- youtube.com/shorts/pArdZQLeZMg (@Culzert, 21s): "NEVER OPEN A TRUNK IN GTA 6", susto. Gameplay em tela cheia vertical, texto grande estilo meme no topo, música do jogo.
- youtube.com/shorts/i10ZByigIbM (@yungcamowrld, 67s): "Throwing a Basketball at Random Strangers", comédia com NPCs, texto branco no topo, falas legendadas.
- youtube.com/shorts/BMb3Eg67gUA (48s): "This GTA 6 NPC Is Actually TERRIFYING", gameplay no meio com legenda palavra por palavra (destaque amarelo).
Estilo: sem webcam, só gameplay, gancho em texto no topo, 20-70s, NPCs engraçados ou assustadores.

**Why:** pedido direto. Substitui o layout com webcam ([[layout-webcam-destaque]]) para os próximos vídeos.
**How to apply:** baixar Shorts gringos de GTA 6 pelo PC dele (yt-dlp), traduzir a fala/o texto pra PT, trocar o texto do topo por um em PT e dar crédito ao canal original. O risco de "conteúdo reutilizado" fica com ele (ver [[regras-clipes-gta6]]).

**Como foi feito (Lote 17, clipes 51-58, 24/11):** transcrição com o modelo whisper em inglês (`modelo`), tradução à mão, tarjas pretas 100% opacas por cima do texto/legenda em inglês (meio transparente deixa o inglês aparecer), gancho em caixa branca no topo, crédito "vídeo: Canal" no rodapé. Pular Shorts com música de fundo (Content ID) e com NPC de biquíni.

**Formato compilação (Lote 18, clipes 59-60, 24/11):** o Instagram marcou conteúdo não original, então passei a juntar 3-4 Shorts de canais diferentes num ranking (#4 a #1). Layout próprio: título branco no topo, selo amarelo com o número, gameplay recortado (sem o texto do original) e com zoom sobre o fundo desfocado, legenda PT embaixo, barra de progresso amarela e crédito por cena. Script: scratchpad/yt2/comp.py. yt-dlp no PC roda como `python -m yt_dlp`.
