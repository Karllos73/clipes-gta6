import type { Tela } from '../App'
import { useEstado } from '../estado'
import { SeloRede, Topo, mil } from '../componentes/comum'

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
      <div className="grade g-2-1">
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
