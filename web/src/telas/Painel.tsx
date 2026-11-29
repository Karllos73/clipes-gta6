import { pcOnline, type Tela } from '../App'
import { useEstado } from '../estado'
import { Barra, SeloRede, Topo, Vazio, mil } from '../componentes/comum'
import { dataHora, FUSO } from '../rotulos'

export default function Painel({ ir }: { ir: (t: Tela) => void }) {
  const { estado, acao } = useEstado()
  const emRevisao = estado.fila.filter((f) => f.etapa === 'em revisão')
  const producao = estado.fila.filter((f) => f.etapa !== 'aprovado')
  const agora = Date.now()
  const proximos = estado.posts
    .filter((p) => (p.estado === 'agendado' || p.estado === 'manual') && Date.parse(p.quando) > agora - 3600_000)
    .sort((a, b) => a.quando.localeCompare(b.quando))
    .slice(0, 6)
  const semana = estado.posts.filter((p) => agora - Date.parse(p.quando) < 7 * 86400_000)
  const views = semana.reduce((s, p) => s + (p.views ?? 0), 0)
  const falhas = estado.posts.filter((p) => p.estado === 'falhou')
  const novos = estado.fontes.filter((f) => f.estado === 'novo')
  const hoje = new Date().toLocaleDateString('pt-BR', { timeZone: FUSO, weekday: 'long', day: '2-digit', month: '2-digit' })

  return (
    <>
      <Topo
        titulo="Olá, Ruann"
        sub={`${hoje[0].toUpperCase()}${hoje.slice(1)}. Isso é o que precisa de você.`}
        acoes={<button className="btn prim" onClick={() => ir('fontes')}>+ Buscar clipes novos</button>}
      />

      <div className="pilha">
        {estado.alertas.map((a) => (
          <div className="alerta" key={a}>
            <span style={{ flex: 1 }}>⚠ {a}</span>
            <button className="btn peq" onClick={() => acao({ tipo: 'alerta.remover', texto: a })}>Dispensar</button>
          </div>
        ))}
        {falhas.map((p) => (
          <div className="alerta" key={p.id}>⚠ O post do clipe #{p.n} no {p.rede} falhou. Veja na Agenda.</div>
        ))}
      </div>

      <div className="grade g4 mt">
        <div className="cartao">
          <div className="rotulo">Views na semana</div>
          <div className="numero">{mil(views)}</div>
          <div className="mini">dos posts com views anotadas</div>
        </div>
        <div className="cartao">
          <div className="rotulo">Esperando sua revisão</div>
          <div className="numero" style={{ color: 'var(--rosa)' }}>{emRevisao.length}</div>
          <button className="btn peq mt" onClick={() => ir('revisao')}>Revisar</button>
        </div>
        <div className="cartao">
          <div className="rotulo">Na linha de produção</div>
          <div className="numero">{producao.length - emRevisao.length}</div>
          <div className="mini">próximo número: {estado.numeracao.proximoClipe}</div>
        </div>
        <div className="cartao">
          <div className="rotulo">PC de edição</div>
          <div className="numero" style={{ fontSize: 20, marginTop: 6 }}>{pcOnline(estado.pc.ultimoContato) ? '🟢 online' : '⚪ offline'}</div>
          <div className="mini">{estado.pc.ultimoContato ? `último contato ${dataHora(estado.pc.ultimoContato)}` : 'ainda não conectado'}</div>
        </div>
      </div>

      <div className="grade g-2-1 mt">
        <section className="cartao">
          <div className="linha entre">
            <h2>Linha de produção</h2>
            <button className="btn peq" onClick={() => ir('fila')}>Abrir fila</button>
          </div>
          {producao.length === 0 ? (
            <Vazio>Nada sendo editado. {novos.length ? `Tem ${novos.length} clipe(s) novo(s) em Buscar VODs.` : 'Adicione clipes em Buscar VODs.'}</Vazio>
          ) : (
            <div className="tabela-wrap">
              <table>
                <thead>
                  <tr><th>Nº</th><th>Streamer</th><th>Gancho</th><th>Etapa</th><th style={{ width: 140 }}>Progresso</th></tr>
                </thead>
                <tbody>
                  {producao.map((f) => (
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
          )}
        </section>

        <div className="pilha">
          <section className="cartao">
            <div className="linha entre">
              <h2>Próximos posts</h2>
              <button className="btn peq" onClick={() => ir('agenda')}>Agenda</button>
            </div>
            {proximos.length === 0 ? <Vazio>Nenhum post marcado.</Vazio> : (
              <div className="pilha" style={{ gap: 10 }}>
                {proximos.map((p) => (
                  <div key={p.id} className="linha entre">
                    <span><b>#{p.n}</b> <span className="mini">{dataHora(p.quando)}</span></span>
                    <SeloRede rede={p.rede} />
                  </div>
                ))}
              </div>
            )}
          </section>
          <section className="cartao">
            <div className="linha entre">
              <h2>Em alta</h2>
              <button className="btn peq" onClick={() => ir('tendencias')}>Ver tudo</button>
            </div>
            {estado.tendencias.itens.filter((t) => !t.alerta).slice(0, 3).map((t) => (
              <div key={t.titulo} style={{ marginBottom: 10 }}>
                <div>{t.titulo}</div>
                <div className="mini">{t.fonte}</div>
              </div>
            ))}
          </section>
        </div>
      </div>
    </>
  )
}
