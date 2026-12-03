import type { Tela } from '../App'
import { useEstado } from '../estado'
import { SeloRede, Topo, mil } from '../componentes/comum'
import { ESTILOS } from '../rotulos'

export default function Tendencias({ ir }: { ir: (t: Tela) => void }) {
  const { estado } = useEstado()
  const TENDENCIAS = estado.tendencias.itens
  const ESTRATEGIAS = estado.estrategias
  return (
    <>
      <Topo
        titulo="Tendências e estratégias"
        sub={`Lista do Caçador de tendências de ${estado.tendencias.data.split('-').reverse().join('/')} e o que as contas parecidas estão fazendo pra viralizar.`}
        
      />
      <IdeiasDaSemana ir={ir} />
      <div className="grade g-2-1 mt">
        <section className="cartao">
          <h2>Bombando nas últimas 48h</h2>
          <div className="tabela-wrap">
            <table>
              <thead><tr><th>Assunto</th><th>Calor</th><th>Gancho sugerido</th><th /></tr></thead>
              <tbody>
                {TENDENCIAS.map((t) => (
                  <tr key={t.titulo} className={t.alerta ? 'apagado' : ''}>
                    <td><div>{t.url ? <a href={t.url} target="_blank" rel="noreferrer">{t.titulo}</a> : t.titulo}</div><div className="mini">{t.fonte}</div></td>
                    <td className="calor" aria-label={`calor ${t.calor} de 3`}>{'🔥'.repeat(t.calor)}</td>
                    <td>{t.alerta ? <span className="selo s-vermelho">{t.alerta}</span> : <b>{t.gancho}</b>}</td>
                    <td>{!t.alerta && <button className="btn peq" onClick={() => ir('fontes')}>Achar clipes</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="cartao">
          <h2>Streamers que mais rendem</h2>
          <Ranking />
        </section>
      </div>

      <section className="cartao mt">
        <h2>O que está funcionando em outras contas</h2>
        <div className="grade g2">
          {ESTRATEGIAS.map((e) => (
            <div key={e.conta} className="card-clipe">
              <div className="linha entre"><b>{e.conta}</b><SeloRede rede={e.rede} /></div>
              <div className="sutil">{e.oQueFaz}</div>
              <div className="mini">{e.resultado}</div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}

// Rotina semanal: o pesquisador traz 10 ideias, você escolhe de 3 a 5. Ideia com link entra direto na fila de edição.
function IdeiasDaSemana({ ir }: { ir: (t: Tela) => void }) {
  const { estado, acao, ocupado } = useEstado()
  const semana = estado.semana
  if (!semana) {
    return (
      <section className="cartao">
        <h2>Ideias da semana</h2>
        <div className="mini">Toda segunda de manhã o pesquisador do time traz 10 ideias aqui. Você escolhe de 3 a 5 e elas entram na fila de edição.</div>
      </section>
    )
  }
  const escolhidas = semana.ideias.filter((x) => x.escolhida).length
  return (
    <section className="cartao">
      <div className="linha entre">
        <h2>Ideias da semana ({semana.data.split('-').reverse().join('/')})</h2>
        <span className={'selo ' + (escolhidas >= 3 && escolhidas <= 5 ? 's-verde' : 's-roxo')}>{escolhidas} de 3 a 5 escolhidas</span>
      </div>
      {semana.analise && semana.analise.length > 0 && (
        <div className="mt">
          <b>Semana passada, pelo analista</b>
          <ul className="mini" style={{ margin: '6px 0 0', paddingLeft: 18 }}>
            {semana.analise.map((l) => <li key={l}>{l}</li>)}
          </ul>
        </div>
      )}
      <div className="grade g2 mt">
        {semana.ideias.map((x) => (
          <div key={x.id} className="card-clipe" style={x.escolhida ? { outline: '2px solid var(--ciano)' } : undefined}>
            <div className="linha entre">
              <b>{x.url ? <a href={x.url} target="_blank" rel="noreferrer">{x.titulo}</a> : x.titulo}</b>
              {x.categoria && <span className="selo s-roxo">{x.categoria}</span>}
            </div>
            <div className="sutil">{x.gancho}</div>
            <div className="mini">{x.porque}</div>
            <div className="mini">{[x.streamer, x.estilo && ESTILOS[x.estilo]].filter(Boolean).join(' · ')}</div>
            <div className="linha mt">
              {x.escolhida ? (
                <>
                  <span className="mini">{x.n !== undefined ? `Na fila como #${x.n}` : 'Escolhida (sem link: ache o clipe em Buscar VODs)'}</span>
                  <button className="btn peq" disabled={ocupado} onClick={() => acao({ tipo: 'ideia.escolher', id: x.id, escolhida: false })}>Desfazer</button>
                  {x.n === undefined && <button className="btn peq" onClick={() => ir('fontes')}>Achar clipes</button>}
                </>
              ) : (
                <button className="btn peq ok" disabled={ocupado} onClick={() => acao({ tipo: 'ideia.escolher', id: x.id, escolhida: true })}>Escolher</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Ranking() {
  const { estado } = useEstado()
  const porStreamer = new Map<string, { views: number; posts: number }>()
  for (const p of estado.posts) {
    if (!p.views) continue
    const s = estado.fila.find((f) => f.n === p.n)?.streamer ?? '?'
    const atual = porStreamer.get(s) ?? { views: 0, posts: 0 }
    porStreamer.set(s, { views: atual.views + p.views, posts: atual.posts + 1 })
  }
  const lista = [...porStreamer.entries()].map(([s, v]) => ({ s, media: Math.round(v.views / v.posts) })).sort((a, b) => b.media - a.media)
  if (!lista.length) return <div className="mini">Aparece aqui quando você anotar as views dos posts na Agenda.</div>
  return (
    <div className="pilha" style={{ gap: 10 }}>
      {lista.map((x) => (
        <div key={x.s} className="linha entre">
          <span>{x.s}</span>
          <span><b>{mil(x.media)}</b> <span className="mini">views/post</span></span>
        </div>
      ))}
    </div>
  )
}
