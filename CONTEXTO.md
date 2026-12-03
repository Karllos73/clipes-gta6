# Contexto do projeto Clipes GTA VI (canal AnalogVice)

Atualizado em 29/11/2026. Dono: Ruann. **Sempre responder em português.**

## Numeração atual
- **Próximo clipe: 195.** (Atenção: `scripts/specs/spec47.json` já tem um rascunho para 195 a 198 — alanzoka split/story/drop e Cellbit goofy. Confira em `Downloads\clipes-gta6\prontos` se já foram renderizados antes de reutilizar os números.)
- **Próximo compilado horizontal: 5.** (1 a 4 em `compilados/`.)
- Histórico: lotes 1 a 47. Clipes 172-177 foram o lote 42; a série continuou a partir do 178 na thread "Aprender estilo de edição dos Shorts de referência".

## Canal e objetivo
- Nome: **AnalogVice** (antes "Neon Clipes", trocado em 22/11). Identidade synthwave/neon, palmeiras, carro, sem marcas da Rockstar. Bios em `perfil/bio.md`.
- Objetivo: viralizar e monetizar rápido, sem meta fixa. Plataformas: TikTok, YouTube Shorts, Instagram Reels. Publicação é manual (não há conector para postar).
- Tempo do Ruann: ~2h por dia.
- Uma conta só, misturando streamers BR e gringos; clipe gringo leva legenda em PT.

## Conteúdo
- Cortes de **outros streamers** jogando GTA VI (ele não grava gameplay próprio).
- Foco atual: streamers BR, principalmente **Cellbit** (24/11: "os clipes dele estão dando bastante views"). Também alanzoka, Tio Orochi, yayahuz, Gaules, Baiano, Kai Cenat, Speed.
- Prefere humor e ação (perseguição, tiroteio, fuga). Aceita missão/história, mas **pular**: cutscene pura, final/spoiler, nudez, crueldade animal (rinha de galo, chutar gato), conteúdo antes do lançamento (19/11/2026).
- Quer também clipes de mais de 1 min com trechos de ação.
- Qualidade: só VOD/clipe em **1080p ou mais** (720p não serve).
- Sempre dar crédito ao streamer (texto pequeno).

## Direitos e riscos
- GTA VI lançou em 19/11/2026. Gameplay de antes é vazamento: a Rockstar derruba. Evitar early access.
- Mesmo depois do lançamento, a Rockstar derruba finais/spoilers e cutscenes isoladas. Título e capa sem spoiler.
- 21/11: Ruann liberou cortar streamers famosos sem campanha de corte e assumiu o risco. Campanhas do Content Rewards (AsianJeff, KreekCraft, Dylan Page, Kai Cenat) seguem como opção (exigem aviso de publi).
- 24/11: o Instagram marcou 4 cortes como "Conteúdo não original" e restringiu recomendação; monetização pendente por "Presença estabelecida". Precisa de mais transformação (edição forte, reação, narração). ElevenLabs só tinha 43 créditos, então seguiu sem narração.
- 27/11: música e meme podem ser embutidos ("qualquer coisa eu tiro depois"), ele assume o risco de claim.

## Estilo de edição (o que vale hoje)
Ordem cronológica das decisões, a mais nova vence:
1. 23/11: webcam do streamer em destaque, com zoom in/out.
2. 24/11: CTA/gancho com o tema do vídeo aparece só no começo (~3s) e some; legenda mais acima.
3. 27/11: estilo meme TikTok (refs tiktok.com/@eugianko/video/7710649068686494983 e @lc_ludolfo/video/7712209463050013972): cam em cima AO MESMO TEMPO que o jogo, zoom no rosto no desfecho, flash, SFX, música em alta. **Diversificar**: cada vídeo com música e edição diferentes.
4. 27/11 (goofy, clipe 144): gostou do zoom no rosto. **NÃO** quer tremida nem pausa/congelamento. Legenda grande só com palavras-chave, aparecendo o mínimo possível.
5. 27/11 23h: novas referências (YouTube Shorts nrf8gDfCNiY, sQYCrKsXWyM, 4MMrdObsN0s, eSf2aV47cTg, Y_6J8SthWTw). Copiar legenda, efeitos sonoros e visuais, diversificando ao máximo. Virou os 5 estilos de `estilos-referencia.md` e `scripts/estilos.py`.
6. 28/11: compilado 4 feito LIMPO (só áudio original, crédito pequeno, fade) porque ele achou a edição dos clipes 178-182 "forçada demais" para compilado.
7. 28/11 20h58 (mais recente): melhorar o rastreamento do rosto do streamer (`scripts/facetrack.py`), zooms totais rápidos na cam para dinamismo, explorar SFX goofy, clarões brancos e coloridos, aplicar estratégias de captação de atenção de Reels.

Músicas que ele pediu (ficam em `Downloads\clipes-gta6\musicas`): Chopin Nocturne No.2, QKThr (Aphex Twin), Blood (tema do Dexter), Where You At lullaby, Lacrimosa (Mozart), Intervallo II, Dragon Fly, ohno, Curb (com card "Directed by Robert B. Weide"), vine boom, bruh, monkeys, metamorphosis, murder. SFX em `Downloads\clipes-gta6\sfx`.

## Posição da webcam por streamer (frame 1920x1080, x,y,w,h)
A cam muda entre lives: confira sempre na fonte.
- **Cellbit**: caixa roxa em cima à direita (1392,174,528,294) ou (1460,175,420,280); em cima à esquerda (10,120,420,280) ou (0,120,454,252) com gx=480; recorte verde embaixo à esquerda (150,720,510,340) gx=480; embaixo à direita (1210,720,510,340). Tem legenda automática branca/roxa. VODs só para inscritos; clipes públicos baixam em 1080p.
- **alanzoka**: (1502,496,384,256) ou (1500,276,384,256); em 1440p (1992,648,536,352) no frame 2560. Às vezes liga legenda automática.
- **Tio Orochi**: VODs públicas 1080p60. Cam pequena que muda por clipe; cortar o jogo em (0,0,1600,900). Conferir nudez.
- **yayahuz**: (1486,482,408,272), caixa roxa.
- **Kai Cenat**: legenda ao vivo em inglês (cobrir com tarja preta em y1526 h92 no vertical); cam (0,350,240,160) ou (10,440,360,240).
- **Baiano**: (1550,425,350,220), jogo (0,0,1500,844). **Gaules**: (1500,345,380,239).
- Achar clipes: `twitch.tv/{canal}/clips?filter=clips&range=24hr`. Novos BR: `/directory/category/grand-theft-auto-vi?sort=VIEWER_COUNT&tl=Português`.

## Parte técnica
- **Download só funciona no PC do Ruann** (a nuvem bloqueia Twitch/YouTube). `python -m yt_dlp`. Se o YouTube pedir "não sou robô", atualizar: `python -m pip install -U yt-dlp`. Cookies do Chrome não funcionam (criptografia nova); usar Firefox ou esperar.
- Sem PC: baixar no celular, subir no Google Drive com "qualquer pessoa com o link" e mandar o link; baixar por `drive.usercontent.google.com/download?id=ID&export=download&confirm=t` (o conector do Drive só baixa até 10 MB).
- Transcrição: faster-whisper com modelo multilíngue em `modelo-pt` / `modelo-pt-base` no PC (o `base.en` não entende PT). Scripts `words.py`, `review.py`, `transcricao/tr_pt.py`.
- Python de mídia do PC: `C:/Users/Pichau/.venvs/media`. Fontes Montserrat/Impact em `AppData/Local/Microsoft/Windows/Fonts`. Saída em `Downloads\clipes-gta6\prontos`.
- Arquivo > 25 MB não volta da nuvem para o PC: recodificar (crf 29, maxrate 1.4M) ou cortar em partes de 24 MB e juntar no PC conferindo o MD5 (pegadinha: pôr 1 byte extra no começo do primeiro pedaço).
- Skill **ghost-editor** instalada no PC (`~/.claude/skills/ghost-editor`), feita para Mac/talking-head; o `facetrack.py` usa o modelo YuNet dela.

## Scripts (`scripts/`)
| Script | Uso |
|---|---|
| `estilos.py` | Renderizador atual (lote 43+), 5 estilos: split, neon, story, goofy, drop. `python estilos.py specs/spec47.json [n...]` |
| `facetrack.py` | Rastreia o rosto dentro da cam (OpenCV YuNet) para zoom no rosto |
| `goofy.py` / `goofy_batch.py` | Estilo goofy (clipe 144 e lotes seguintes) |
| `render.py` / `render33.py` | Layout v2/v3 (cam em cima, jogo embaixo, gancho só no começo) |
| `compilado.py` | Compilado horizontal 1920x1080 com crédito e capítulos |
| `words.py` / `review.py` | Timestamps por palavra e revisão de clipes com faster-whisper |

## Rotinas e outros
- **Time de especialistas (03/12/2026)**: chefe de operações + pesquisador, roteirista, editor, social-media e analista em
  `.claude/agents/`. Rotina semanal (segunda) em `scripts/nuvem/SEMANA.md`: 10 ideias na tela Tendências, o Ruann
  escolhe de 3 a 5, ideia com link entra na fila. Aprovar na Revisão é a aprovação para postar (decisão do Ruann em 03/12).
  CSVs de métricas em `metricas/`.
- Tarefa diária "Caçador de tendências GTA 6" (7h17, horário de Fortaleza) salva listas em `tendencias/`.
- 24/11 ele quis um "canal dark" com 6 agentes de IA (tendências, roteiro, narração, edição, capa, publicação); parou na narração por falta de créditos do ElevenLabs (voz testada "Gabriel").
- Detalhes brutos de cada decisão estão em `memoria/`.
