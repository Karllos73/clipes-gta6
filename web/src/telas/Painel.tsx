import type { Tela } from '../App'
import { FILA, FONTES, POSTS, RESUMO, TENDENCIAS } from '../dados'
import { Barra, SeloRede, Topo, mil } from '../componentes/comum'

export default function Painel({ ir }: { ir: (t: Tela) => void }) {
  const emRevisao = FILA.filter((f) => f.etapa === 'em revisão')
  const proximos = POSTS.filter((p) => p.estado === 'agendado' || p.estado === 'manual').slice(0, 5)
  const novos = FONTES.filter((f) => f.estado === 'novo' && f.alertas.length === 0)

  return (
    <>
      <Topo
        titulo="Olá, Ruann"
        sub="Domingo, 29/11. Isso é o que precisa de você hoje."
        acoes={<button className="btn prim" onClick={() => ir('fontes')}>+ Buscar clipes novos</button>}
      />

      <div className="pilha">
        {RESUMO.alertas.map((a) => (
          <div className="alerta" key={a}>⚠ {a}</div>
        ))}
      </div>

      <div className="grade g4 mt">
        <div className="cartao">
          <div className="rotulo">Views na semana</div>
          <div className="numero">{mil(RESUMO.viewsSemana)}</div>
          <div className="mini">somando as 3 redes</div>
        </div>
        <div className="cartao">
          <div className="rotulo">Esperando sua revisão</div>
          <div className="numero" style={{ color: 'var(--rosa)' }}>{emRevisao.length}</div>
          <button className="btn peq mt" onClick={() => ir('revisao')}>Revisar agora</button>
        </div>
        <div className="cartao">
          <div className="rotulo">Na fila de edição</div>
          <div className="numero">{FILA.length - emRevisao.length}</div>
          <div className="mini">próximo número livre: {RESUMO.proximoClipe}</div>
        </div>
        <div className="cartao">
          <div className="rotulo">Seguidores</div>
          <div className="linha mt" style={{ gap: 14 }}>
            <span><b>{mil(RESUMO.seguidores.tiktok)}</b> <span className="mini">TikTok</span></span>
            <span><b>{mil(RESUMO.seguidores.shorts)}</b> <span className="mini">YT</span></span>
            <span><b>{mil(RESUMO.seguidores.reels)}</b> <span className="mini">IG</span></span>
          </div>
        </div>
      </div>

      <div className="grade g-2-1 mt">
        <section className="cartao">
          <div className="linha entre">
            <h2>Linha de produção</h2>
            <button className="btn peq" onClick={() => ir('fila')}>Abrir fila</button>
          </div>
          <div className="tabela-wrap">
            <table>
              <thead>
                <tr><th>Nº</th><th>Streamer</th><th>Gancho</th><th>Etapa</th><th style={{ width: 140 }}>Progresso</th></tr>
              </thead>
              <tbody>
                {FILA.map((f) => (
                  <tr key={f.n}>
                    <td><b>{f.n}</b></td>
                    <td>{f.streamer}</td>
                    <td>{f.gancho.replace(' | ', ' ')}</td>
                    <td><span className={'selo ' + (f.etapa === 'em revisão' ? 's-rosa' : 's-ciano')}>{f.etapa}</span></td>
                    <td><Barra valor={f.progresso} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="pilha">
          <section className="cartao">
            <div className="linha entre">
              <h2>Próximos posts</h2>
              <button className="btn peq" onClick={() => ir('agenda')}>Agenda</button>
            </div>
            <div className="pilha" style={{ gap: 10 }}>
              {proximos.map((p, i) => (
                <div key={i} className="linha entre">
                  <span><b>#{p.n}</b> <span className="mini">{p.hora}</span></span>
                  <SeloRede rede={p.rede} />
                </div>
              ))}
            </div>
          </section>
          <section className="cartao">
            <div className="linha entre">
              <h2>Em alta hoje</h2>
              <button className="btn peq" onClick={() => ir('tendencias')}>Ver tudo</button>
            </div>
            {TENDENCIAS.filter((t) => !t.alerta).slice(0, 3).map((t) => (
              <div key={t.titulo} style={{ marginBottom: 10 }}>
                <div>{t.titulo}</div>
                <div className="mini">{t.fonte}</div>
              </div>
            ))}
            <div className="mini">{novos.length} clipes novos sem alerta esperando em Buscar VODs.</div>
          </section>
        </div>
      </div>
    </>
  )
}
