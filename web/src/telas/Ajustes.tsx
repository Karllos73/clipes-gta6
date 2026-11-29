import { RESUMO, STREAMERS } from '../dados'
import { Topo } from '../componentes/comum'

export default function Ajustes() {
  return (
    <>
      <Topo titulo="Ajustes" sub="Só você usa este painel, então não tem cadastro nem login de outras pessoas." />
      <div className="grade g2">
        <section className="cartao">
          <h2>Numeração</h2>
          <div className="linha">
            <label className="mini" htmlFor="nc">Próximo clipe</label>
            <input id="nc" className="campo" type="number" defaultValue={RESUMO.proximoClipe} style={{ width: 100 }} />
            <label className="mini" htmlFor="ncp">Próximo compilado</label>
            <input id="ncp" className="campo" type="number" defaultValue={RESUMO.proximoCompilado} style={{ width: 80 }} />
          </div>
        </section>
        <section className="cartao">
          <h2>PC de edição</h2>
          <div className="sutil">Pasta: <code>C:\Users\Pichau\Downloads\clipes-gta6</code></div>
          <div className="sutil">Saída: <code>prontos\</code></div>
          <div className="mini mt">O download da Twitch e do YouTube só funciona no PC (yt-dlp com cookies do Firefox).</div>
        </section>
      </div>
      <section className="cartao mt">
        <h2>Streamers acompanhados</h2>
        <div className="tabela-wrap">
          <table>
            <thead><tr><th>Streamer</th><th>Plataforma</th><th>Prioridade</th><th>Posição da cam</th></tr></thead>
            <tbody>
              {STREAMERS.map((s) => (
                <tr key={s.login}>
                  <td><b>{s.nome}</b></td>
                  <td>{s.plataforma}</td>
                  <td><span className={'selo ' + (s.prioridade === 'alta' ? 's-rosa' : s.prioridade === 'média' ? 's-ciano' : 's-cinza')}>{s.prioridade}</span></td>
                  <td className="mini">{s.cam}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button className="btn peq mt">+ Adicionar streamer</button>
      </section>
    </>
  )
}
