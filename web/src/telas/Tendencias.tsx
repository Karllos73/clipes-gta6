import { ESTRATEGIAS, STREAMERS, TENDENCIAS } from '../dados'
import { SeloRede, Topo, mil } from '../componentes/comum'

export default function Tendencias() {
  return (
    <>
      <Topo
        titulo="Tendências e estratégias"
        sub="Lista do Caçador de tendências (todo dia às 7h17) e o que as contas parecidas estão fazendo pra viralizar."
        acoes={<button className="btn">⟳ Rodar pesquisa agora</button>}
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
                    <td><div>{t.titulo}</div><div className="mini">{t.fonte}</div></td>
                    <td className="calor" aria-label={`calor ${t.calor} de 3`}>{'🔥'.repeat(t.calor)}</td>
                    <td>{t.alerta ? <span className="selo s-vermelho">{t.alerta}</span> : <b>{t.gancho}</b>}</td>
                    <td>{!t.alerta && <button className="btn peq">Achar clipes</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="cartao">
          <h2>Streamers que mais rendem</h2>
          <div className="pilha" style={{ gap: 10 }}>
            {[...STREAMERS].sort((a, b) => b.viewsMedias - a.viewsMedias).map((s) => (
              <div key={s.login} className="linha entre">
                <span>{s.nome} <span className="mini">{s.plataforma}</span></span>
                <span><b>{mil(s.viewsMedias)}</b> <span className="mini">views/clipe</span></span>
              </div>
            ))}
          </div>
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
              <button className="btn peq" style={{ alignSelf: 'flex-start' }}>Testar no próximo clipe</button>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
