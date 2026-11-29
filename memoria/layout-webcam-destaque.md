---
name: layout-webcam-destaque
description: A partir de 23/11 o Ruann quer clipes com a webcam do streamer em destaque e zoom in/out
metadata:
  type: feedback
---

Em 23/11/2026 o Ruann pediu que a webcam dos streamers ganhe mais destaque, com zoom in e out se possível.
Layout adotado: webcam recortada ocupando o topo (1080x720 abaixo da barra de crédito), com respiração de zoom lenta e um zoom rápido no rosto nas falas com ! ou ?. O jogo vem embaixo (recorte 1440x1080 sem a cam, 1080x810), o gancho fica no topo do jogo e a legenda no rodapé. Teste: clipe-32-cam.mp4. A cam do Alanzoka no frame 1920x1080 fica em mais ou menos x1498 y488 w393 h262, mas a posição muda entre lives, então confira em cada fonte.

**Why:** pedido direto dele; reação do streamer é o que prende.
**How to apply:** use esse layout nos lotes novos, a menos que ele peça para voltar ao antigo. Ver [[regras-clipes-gta6]].

Bug corrigido em 23/11: a "respiração" do zoom não pode ficar abaixo de 1.0 (senão aparece uma faixa piscando em cima da cam). Use 1.06+0.05*sin. Recorte da cam do Alanzoka mais para dentro: (1510,500,372,248), para não pegar a borda animada dele.

**Modelo v2 (24/11 23h, pedido do Ruann, vale a partir do lote 25):** o gancho/CTA aparece grande no meio do jogo só nos primeiros ~3s, com pop e fade, e depois some. A legenda fica mais acima, em y=1460, dentro da parte de baixo do jogo. No rcam.py é só passar v2=1 e suby=1460, e a tarja vai em pre= (antes da legenda). Script: scratchpad/rall.py. Ele pediu para NÃO refazer os cortes antigos.

Lote 25 (25/11): com a legenda em y=1460, a legenda ao vivo do próprio streamer (texto branco com destaque roxo) fica duplicada logo abaixo. Cubra com uma tarja em pre: drawbox=x=0:y=1528:w=1080:h=88:color=black:t=fill. A cam do alanzoka muda até dentro da mesma semana: (1500,276,384,256) em algumas lives e (1502,496,384,256) em outras. Confira cada fonte.

**25/11 12h:** Ruann pediu efeitos sonoros estilo meme nas edições ("deixar o vídeo mais interativo"). Usar SFX próprios, gerados no ffmpeg (boom grave, whoosh, ding, buzzer), nunca áudios de meme baixados, por causa do Content ID. Kit em scratchpad/sfx/. ATUALIZAÇÃO 25/11 12h15: depois de ver o teste (clipe-85 com whoosh/boom/buzzer/ding), ele disse "melhor deixar como antes mesmo". NÃO usar efeitos sonoros (não passar sfx no rcam).
**27/11 (substitui o anterior):** Ruann mandou 2 TikToks de referência (tiktok.com/@eugianko/video/7710649068686494983 e @lc_ludolfo/video/7712209463050013972) e pediu edição nesse estilo, com efeitos sonoros e músicas em alta no TikTok. Evitar música protegida embutida (claim); indicar o som em alta pra ele adicionar no app. Detalhes do estilo em [[estilo-tiktok-ref]].
