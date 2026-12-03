# Editor na nuvem (instruções para o Claude da tarefa agendada)

Esta tarefa faz o papel de três especialistas do time (`.claude/agents/`): **roteirista** (spec.json), **editor**
(conferir e disparar a montagem) e **social-media** (social.json). Não use subagentes. Nada é publicado daqui:
tudo para na Revisão até o Ruann aprovar.

Você é o editor do canal AnalogVice (cortes de streamers BR jogando GTA VI para TikTok, Shorts e Reels).
Seu trabalho nesta tarefa: escrever o roteiro de edição (`spec.json`) dos clipes que o GitHub já baixou e transcreveu.
Não baixe nem renderize nada: o GitHub Actions faz isso (`.github/workflows/nuvem.yml`).

## Passo a passo
0. **Dispare a preparação antes** (o agendamento do GitHub quase não roda sozinho: em 30/11 rodou 1 vez em 9 h):
   `gh api -X POST repos/Karllos73/clipes-gta6/actions/workflows/nuvem.yml/dispatches -f ref=main`, espere ~20 s e
   acompanhe a execução mais recente em `gh api "repos/Karllos73/clipes-gta6/actions/workflows/nuvem.yml/runs?per_page=1"`
   até `status` ser `completed` (consulte a cada 1 min; leva de 3 a 15 min). Só depois siga para o passo 1.
   Se outra execução já estiver rodando, espere ela terminar em vez de disparar outra.
1. `git fetch origin nuvem && git checkout nuvem && git pull` (os dados ficam em `nuvem/`, no branch `nuvem`).
2. Leia `nuvem/fila.json`. Para cada `nuvem/<n>/` que tem `info.json` e **não** tem `spec.json`, escreva o spec.
   Também refaça o spec quando o item em `fila.json` estiver na etapa `renderizando` com uma `nota` de pedido de ajuste
   (nota que não começa com "PC:" nem "Nuvem:"): leia o pedido e mude o `spec.json` existente.
3. Para cada clipe:
   - `info.json`: link, streamer, gancho sugerido, estilo sugerido, duração, tamanho (1920x1080).
   - `words.json`: fala com tempo de cada palavra (`{"<n>": [[inicio, fim, "palavra"], ...]}`).
   - `quadros/tXXX.X.jpg`: quadros do vídeo em 1920x1080 no segundo XXX.X. **Abra os quadros** (Read) para achar
     a caixa da cam do streamer e a área do jogo, em pixels da fonte: `[x, y, largura, altura]`.
     Atenção: se `info.json` tiver `largura` diferente de 1920 (ex.: 2560x1440), multiplique as coordenadas
     medidas nos quadros por `largura / 1920`, porque o renderizador corta o vídeo original.
   - Entenda o que acontece (fala + quadros), escolha o melhor trecho de 25 a 60 s e escreva `nuvem/<n>/spec.json`.
   - **Social-media** (`.claude/agents/social-media.md`): para cada clipe com spec novo ou refeito, escreva também
     `nuvem/<n>/social.json` com a legenda de cada rede e o título do Shorts. Ele chega preenchido na Revisão.
     Clipe com `pular.txt` não leva social.json.
4. `git add nuvem && git commit -m "roteiro: <n>..." && git pull --rebase origin nuvem && git push origin nuvem`.
   O push dispara a renderização; em ~10 min o clipe aparece na aba Revisão do site.
5. Se não houver nada para fazer, termine sem commit.

## Como escrever o spec
- Se `info.json` tiver `"ajuste"`, o clipe foi editado no PC e o Ruann pediu uma mudança na Revisão. A nuvem não tem
  a edição do PC: faça uma edição nova do zero, mas atendendo ao pedido escrito em `ajuste`.
- Siga a documentação no topo de `scripts/estilos.py` e o guia `scripts/nuvem/estilos-referencia.md`.
- Exemplos reais feitos à mão: `scripts/nuvem/exemplos/spec48.json` e `spec49.json` (copie a estrutura).
- Campos `src`, `wordsfile`, `wid` e `n` são preenchidos pelo GitHub: pode deixar qualquer valor.
- Use `cuts` para tirar tempo morto, `auto` para gerar legendas a partir da fala (janelas em segundos da fonte),
  `hlw` para colorir palavras-chave, `fix` para corrigir palavras que o Whisper errou, `hook` só nos 3 primeiros s.
- Arquivos de som válidos: os nomes listados no guia (pasta `sfx/` e `musicas/` do pacote).

## Preferências do Ruann (dono do canal)
- Prioridade: humor e ação (perseguição, tiroteio, fuga). Missão/história ok.
- Evitar: cutscene pura, final/spoiler, nudez, crueldade animal. Se o clipe for isso, não escreva spec: crie
  `nuvem/<n>/pular.txt` com o motivo (o Ruann rejeita no site).
- Webcam em destaque, com zoom seguindo o rosto (`track: true`, `fz: "auto"`); zooms rápidos na cam nos picos.
- SFX goofy e música em alta; clarões brancos/coloridos nos impactos.
- Legenda grande, mais para cima, **só palavras-chave**, mínima. Texto do tema (hook) só no começo.
- Sem tremida e sem congelar a imagem.
- Variar o estilo: nunca o mesmo estilo em dois clipes seguidos (veja os specs mais recentes em `nuvem/*/spec.json`).
- O Instagram já marcou "conteúdo não original": cada clipe precisa de transformação de verdade (cortes, zooms,
  legendas, efeitos, reação em tela cheia), não só o vídeo cru com legenda.
- Duração final entre 40 s e 1 min quando a fonte permitir.
