---
name: regras-clipes-gta6
description: Regras de direitos para cortar vídeos de GTA VI (lançamento 19/11/2026, takedowns da Rockstar, permissão de streamers)
metadata:
  type: project
  modified: 2026-11-19T01:42:25.360Z
---

- GTA VI lança em 19/11/2026 (PS5/Xbox Series). Gameplay antes disso é vazada e a Rockstar derruba.
- Mesmo após o lançamento, a Rockstar derruba finais/spoilers, cutscenes isoladas e programas de TV do jogo inteiros. Gameplay de mundo aberto sem spoiler é o mais seguro. Thumbnails/títulos também não podem dar spoiler.
- Em 2026-11-21 o usuário liberou cortar streamers famosos sem campanha de corte (ex.: IShowSpeed, Kai Cenat) e assumiu o risco de reclamação. Prefira campanhas quando existirem e sempre dê crédito. Ver skill clipador-gta6 proposta em 2026-11-19.
- Evitar rádio/música do jogo (Content ID).

**Why:** risco de strike/derrubada no canal novo do usuário. Ver [[canal-identidade]].
**How to apply:** antes de buscar ou cortar vídeos, confirmar a fonte e a permissão.

- 2026-11-19: o youtube.com é bloqueado pela rede da nuvem (o yt-dlp recebe 403 do proxy). Para ler a página do vídeo, use o navegador embutido no computador do usuário. Para baixar, é preciso o computador do usuário (Remote Control).
- 2026-11-19: a live do IShowSpeed "PLAYING GTA 6 EARLY ACCESS GAMEPLAY" (qSyo5d-dVzA, de 16/11, antes do lançamento) não tem regra de cortes na descrição. Não achei nenhuma permissão oficial do Speed. Ela foi barrada e ficou aguardando a decisão do usuário.
- 2026-11-19: o que funciona são as campanhas oficiais de clipes do Content Rewards (contentrewards.com/articles/gta-6-clipping lista AsianJeff, KreekCraft, Dylan Page, Kai Cenat e outros). Elas exigem aviso de publi no começo do clipe. O usuário aceita qualquer uma delas.
- Fluxo que funcionou: o Remote Control na pasta Downloads baixa os clipes da Twitch com yt-dlp e o modelo faster-whisper base.en. Depois os arquivos são passados para a nuvem, editados no ffmpeg com a webcam em cima, a gameplay embaixo e legenda em português no meio, e devolvidos para Downloads\clipes-gta6\prontos. Arquivos acima de 25 MB não voltam para o computador.
- 2026-11-20: o ambiente Default (único) só libera Google Drive e ElevenLabs; Twitch e YouTube dão 403 do proxy. O cartão de aprovação no app do usuário só mostra "negar" (não dá para aprovar update_environment pelo app); liberar Twitch só pelas Configurações do projeto > Cloud environment > Allowed domains. Alternativa sem PC: usuário põe os vídeos no Google Drive (liberado) ou manda no chat.
- 2026-11-20 fluxo sem PC que funcionou: usuário baixa o clipe no celular, sobe no Google Drive e deixa "Qualquer pessoa com o link"; a nuvem baixa com curl em drive.usercontent.google.com/download?id=ID&export=download&confirm=t (o conector do Drive só baixa até 10 MB). Transcrição: huggingface bloqueado (sem whisper); ElevenLabs transcribe não aceita vídeo e não há como subir só o áudio, então ler legendas do jogo pelos frames.
- 2026-11-21: o "não sou robô" do YouTube no PC foi resolvido só atualizando o yt-dlp (`python -m pip install -U yt-dlp`, versão 2026.10.26), sem cookies. Tente isso antes de qualquer login.
- 2026-11-21: o Ruann pediu streamers BR (Alanzoka, Davy Jones). Alanzoka faz live na Twitch (VODs 2932200023 de 18/11, 2933657204, 2934932597). Davy Jones faz live na Kick (conteúdo 18+). Os BR começaram a jogar em 18/11 por volta das 11h UTC, no lançamento da Nova Zelândia (versão oficial, não é vazamento). Para pegar o minuto de um clipe da Twitch, abra a página do clipe num iframe pelo navegador embutido e leia o link do VOD (?t=). Na Kick, a data sai do próprio id do clipe (ULID). Chamar a API da Kick com fetch foi bloqueado.
- 2026-11-21 pipeline BR: o modelo faster-whisper base.en não entende português. Use o base multilíngue, salvo no PC em modelo-pt-base (141 MB, dá para passar para a nuvem; o "small" tem 461 MB e passa do limite de 400 MB). Instalar faster-whisper no PC foi bloqueado. Nas lives BR a webcam muda de lugar, então use o layout com a tela inteira no meio e o fundo desfocado (scratchpad render5.py). Dos 15 trechos BR, 11 tinham nudez, boate, cutscene ou nada de ação: o Alanzoka e o Davy jogam muita missão de história.
- Depois de parar o Remote Control, as ferramentas de pasta (stage/commit) podem levar ~5-10 min e uma mensagem nova do usuário pra voltar (22/11). Clipe >25MB não vai pro PC: recodificar com crf 29 maxrate 1.4M.
