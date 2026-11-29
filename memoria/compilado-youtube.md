---
name: compilado-youtube
description: Como foi feito e entregue o compilado horizontal de 19 min pro YouTube (25/11), e o truque pra mandar arquivo grande pro PC
metadata:
  type: project
---
- 25/11: Ruann pediu um "grande compilado na horizontal" pro YouTube. Feito com 28 cortes BR verificados (clipes 43-86, sem os gringos e sem o 47), 18:50, 1080p30, 719 MB. Abertura e encerramento com fundo desfocado, gancho em faixa amarela no topo nos primeiros 4s, crédito pequeno no topo central. Script: scratchpad/comp.py; dados dos clipes: scratchpad/allclips.json (gerado por collect.py). Título, descrição e capítulos: /mnt/project-files/clipes/compilado-youtube.md.
- Entrega de arquivo >25 MB pro PC: o commit só aceita até 25 MB por arquivo. Corte em partes de 24 MB (split -b 24000000) e junte no PC via Remote Control com Python, conferindo o MD5.
- PEGADINHA: a pasta /mnt/project-files altera o primeiro pedaço que começa com cabeçalho MP4 (ganhou 5875 bytes). Ponha 1 byte extra no começo do primeiro pedaço e mande o PC pular esse byte.
- 25/11 tarde: compilado 2 "sem legenda" (pedido do Ruann): 19 clipes do alanzoka (30-40 e 87-94), 19:58, sem gancho, só crédito pequeno no topo. A legenda ao vivo do streamer e a do jogo foram cortadas com zoom (crop=1671:940:249:0). Script scratchpad/comp2.py; texto em /mnt/project-files/clipes/compilado2-youtube.md.
- 28/11: compilado 4 (7:42, 21 clipes 157-177, script scratchpad/c4/build.py) feito LIMPO, só com o áudio original, crédito pequeno e corte com fade, porque Ruann achou a edição dos clipes 178-182 "forçada demais". Texto em /mnt/project-files/clipes/compilado4-youtube.md.
