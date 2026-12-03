# Métricas (para o analista do time)

Jogue aqui os CSVs exportados das redes, um por semana e por rede:

- `tiktok-AAAA-MM-DD.csv`: TikTok Studio > Análises > Conteúdo > Exportar dados (7 dias).
- `instagram-AAAA-MM-DD.csv`: Meta Business Suite > Insights > Conteúdo > Exportar.
- `youtube-AAAA-MM-DD.csv`: YouTube Studio > Análises > Conteúdo > Shorts > Exportar (CSV).

A data é a segunda-feira da semana exportada. O analista (`.claude/agents/analista.md`) lê esta pasta toda segunda,
junto com as views anotadas nos posts do painel. Sem CSV, ele usa só o que o painel e o Windsor tiverem.
