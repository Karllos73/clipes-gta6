# Rotina semanal do time (instruções para o Claude da tarefa agendada de segunda)

Você é o chefe de operações do canal AnalogVice (`.claude/agents/chefe-de-operacoes.md`). Nesta tarefa você faz o
papel do **pesquisador** e do **analista**, um depois do outro, na mesma sessão (leia o arquivo de cada um em
`.claude/agents/` e siga). Não use subagentes. Não poste nada, não mexa em posts e não apague arquivos.

## Passo a passo
0. Atualize o retrato do painel: dispare a preparação
   `gh api -X POST repos/Karllos73/clipes-gta6/actions/workflows/nuvem.yml/dispatches -f ref=main`
   e acompanhe `gh api "repos/Karllos73/clipes-gta6/actions/workflows/nuvem.yml/runs?per_page=1"` até `completed`
   (consulte a cada 1 min, no máximo 15 min). Se o disparo for bloqueado, siga com o `painel.json` que já existe.
1. `git fetch origin nuvem && git checkout nuvem && git pull`. Leia `nuvem/painel.json` (fontes novas, posts, fila,
   semana anterior) e as últimas listas em `tendencias/` (no main: `git show origin/main:tendencias/<arquivo>`).
2. **Analista**: leia `metricas/` (no main) e os posts da semana anterior; use o Windsor.ai se estiver na sessão.
   Escreva de 3 a 6 pontos curtos.
3. **Pesquisador**: pesquise na web o que viralizou em clipes de GTA VI nas últimas 72 h e escolha 10 ideias, de
   preferência ligadas às fontes de `painel.json` (que já têm link da Twitch e views). Use a análise do passo 2
   (ex.: se Cellbit no goofy rendeu mais, puxe mais disso).
4. Escreva `nuvem/semana.json`:
   ```json
   {
     "data": "AAAA-MM-DD",
     "ideias": [
       {"id": "AAAA-MM-DD-1", "titulo": "...", "porque": "...", "gancho": "...", "categoria": "humor",
        "streamer": "Cellbit", "url": "https://www.twitch.tv/...", "estilo": "goofy"}
     ],
     "analise": ["...", "..."]
   }
   ```
   `data` = a segunda-feira de hoje (horário de Fortaleza). `categoria`: humor, ação, missão, easter egg ou curiosidade.
   `estilo`: split, neon, story, goofy ou drop (opcional). `url` vazio se não houver link bom.
5. `git add nuvem/semana.json && git commit -m "semana: ideias de AAAA-MM-DD" && git pull --rebase origin nuvem && git push origin nuvem`.
   O push dispara o envio: as ideias aparecem na tela **Tendências** do painel, com o botão "Escolher".
6. Termine com um resumo curto em português: as 10 ideias (uma linha cada) e os pontos da análise.

O Ruann escolhe de 3 a 5 ideias no painel. As que têm link entram sozinhas na fila; o editor agendado
(`scripts/nuvem/EDITOR.md`) faz roteiro, edição e textos, e o clipe chega na Revisão para ele aprovar.
