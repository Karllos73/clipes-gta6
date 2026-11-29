import { useState } from 'react'
import type { Estilo, Fonte } from '../../shared/tipos'
import { useEstado } from '../estado'
import { Topo, Vazio, mil } from '../componentes/comum'
import { dataHora, ESTILOS, tempo } from '../rotulos'
import { buscarAgora } from '../api'

export default function Fontes() {
  const { estado, acao, ocupado, recarregar } = useEstado()
  const [buscando, setBuscando] = useState(false)
  const [msgBusca, setMsgBusca] = useState<string | null>(null)
  const [streamer, setStreamer] = useState('todos')
  const [mostrarDescartados, setMostrarDescartados] = useState(false)
  const [link, setLink] = useState('')
  const [quem, setQuem] = useState('')
  const [titulo, setTitulo] = useState('')
  const [editando, setEditando] = useState<string | null>(null)

  const visiveis = estado.fontes.filter(
    (f) => (streamer === 'todos' || f.streamer === streamer) && (mostrarDescartados || f.estado !== 'descartado'),
  )

  const adicionar = async () => {
    if (await acao({ tipo: 'fonte.adicionar', url: link, streamer: quem, titulo })) {
      setLink('')
      setTitulo('')
    }
  }

  return (
    <>
      <Topo
        titulo="Buscar VODs e clipes"
        sub="Clipes de GTA VI dos streamers da Twitch (busca sozinha todo dia às 7h) e links que você cola."
        acoes={
          <button
            className="btn prim"
            disabled={buscando}
            onClick={async () => {
              setBuscando(true)
              setMsgBusca(null)
              try {
                const r = await buscarAgora()
                setMsgBusca(`${r.encontrados} clipe(s) novo(s).${r.erros.length ? ' Falhou: ' + r.erros.join('; ') : ''}`)
              } catch (e) {
                setMsgBusca(e instanceof Error ? e.message : String(e))
              } finally {
                setBuscando(false)
                recarregar()
              }
            }}
          >
            {buscando ? 'Buscando…' : '⟳ Buscar agora'}
          </button>
        }
      />
      {(msgBusca || estado.busca) && (
        <div className="mini" style={{ marginBottom: 12 }}>
          {msgBusca ?? `Última busca: ${dataHora(estado.busca!.ultima)}, ${estado.busca!.encontrados} novo(s).`}
          {!msgBusca && estado.busca?.erro && <span style={{ color: 'var(--amarelo)' }}> {estado.busca.erro}</span>}
        </div>
      )}

      <div className="grade g-2-1">
        <section className="cartao">
          <div className="linha" style={{ marginBottom: 14 }}>
            <select className="campo" value={streamer} onChange={(e) => setStreamer(e.target.value)} aria-label="Streamer">
              <option value="todos">Todos os streamers</option>
              {estado.streamers.map((s) => <option key={s.login} value={s.nome}>{s.nome}</option>)}
            </select>
            <label className="chk"><input type="checkbox" checked={mostrarDescartados} onChange={(e) => setMostrarDescartados(e.target.checked)} /> Mostrar descartados</label>
          </div>

          {visiveis.length === 0 ? <Vazio>Nenhum clipe ainda. Cole um link ao lado.</Vazio> : (
            <div className="tabela-wrap">
              <table>
                <thead>
                  <tr><th>Clipe</th><th>Qualidade</th><th>Views</th><th>Alertas</th><th /></tr>
                </thead>
                <tbody>
                  {visiveis.map((f) => (
                    <LinhaFonte key={f.id} f={f} editando={editando === f.id} setEditando={(v) => setEditando(v ? f.id : null)} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="pilha">
          <section className="cartao">
            <h2>Adicionar por link</h2>
            <p className="mini" style={{ marginTop: 0 }}>Sem PC? Baixe no celular, suba no Drive com "qualquer pessoa com o link" e cole aqui.</p>
            <div className="pilha" style={{ gap: 8 }}>
              <input className="campo" placeholder="https://www.twitch.tv/... ou https://drive.google.com/..." value={link} onChange={(e) => setLink(e.target.value)} aria-label="Link" />
              <select className="campo" value={quem} onChange={(e) => setQuem(e.target.value)} aria-label="Streamer do clipe">
                <option value="">Streamer (opcional)</option>
                {estado.streamers.map((s) => <option key={s.login} value={s.nome}>{s.nome}</option>)}
              </select>
              <input className="campo" placeholder="Do que se trata (opcional)" value={titulo} onChange={(e) => setTitulo(e.target.value)} aria-label="Título" />
              <button className="btn prim" disabled={!link.trim() || ocupado} onClick={adicionar}>Adicionar</button>
            </div>
          </section>
          <section className="cartao">
            <h2>Regras do canal</h2>
            <ul className="sutil" style={{ margin: 0, paddingLeft: 18 }}>
              <li>Só 1080p ou mais</li>
              <li>Nada de antes de 19/11 (early access)</li>
              <li>Sem cutscene pura, final ou spoiler</li>
              <li>Sem nudez ou crueldade animal</li>
              <li>Prioridade: humor e ação</li>
            </ul>
          </section>
          <section className="cartao">
            <h2>Fila de download do PC</h2>
            <div className="mini">{estado.fontes.filter((f) => f.estado === 'na fila do PC').length} clipe(s) esperando o PC baixar.</div>
          </section>
        </div>
      </div>
    </>
  )
}

function LinhaFonte({ f, editando, setEditando }: { f: Fonte; editando: boolean; setEditando: (v: boolean) => void }) {
  const { acao, ocupado } = useEstado()
  const [estilo, setEstilo] = useState<Estilo>('split')
  const [gancho, setGancho] = useState('')
  const baixa = f.resolucao !== undefined && f.resolucao < 1080

  return (
    <>
      <tr className={f.estado === 'descartado' ? 'apagado' : ''}>
        <td>
          <div><a href={f.url} target="_blank" rel="noreferrer">{f.titulo}</a></div>
          <div className="mini">{f.streamer} · {f.origem} · {tempo(f.duracao)} · {dataHora(f.criadoEm)}</div>
        </td>
        <td>{f.resolucao ? <span className={'selo ' + (baixa ? 's-vermelho' : 's-verde')}>{f.resolucao}p</span> : <span className="mini">a conferir</span>}</td>
        <td>{f.views ? mil(f.views) : '—'}</td>
        <td>
          {f.alertas.length === 0
            ? <span className="mini">nenhum</span>
            : f.alertas.map((a) => <span key={a} className="selo s-amarelo" style={{ marginRight: 4 }}>{a}</span>)}
        </td>
        <td>
          {f.estado === 'novo' || f.estado === 'baixado' ? (
            <div className="linha" style={{ flexWrap: 'nowrap' }}>
              <button className="btn peq ok" disabled={baixa} onClick={() => setEditando(!editando)}>Editar este</button>
              <button className="btn peq" disabled={ocupado} onClick={() => acao({ tipo: 'fonte.estado', id: f.id, estado: 'descartado' })}>Descartar</button>
            </div>
          ) : f.estado === 'descartado' ? (
            <button className="btn peq" onClick={() => acao({ tipo: 'fonte.estado', id: f.id, estado: 'novo' })}>Voltar</button>
          ) : (
            <span className="selo s-ciano">{f.estado}</span>
          )}
        </td>
      </tr>
      {editando && (
        <tr>
          <td colSpan={5}>
            <div className="linha">
              <select className="campo" value={estilo} onChange={(e) => setEstilo(e.target.value as Estilo)} aria-label="Estilo">
                {Object.entries(ESTILOS).map(([k, v]) => <option key={k} value={k}>{k} · {v}</option>)}
              </select>
              <input className="campo" style={{ flex: 1, minWidth: 180 }} placeholder="Gancho (ex.: SEM QUERER | DEU RÉ)" value={gancho} onChange={(e) => setGancho(e.target.value)} />
              <button
                className="btn prim"
                disabled={ocupado}
                onClick={async () => { if (await acao({ tipo: 'fila.criar', fonteId: f.id, estilo, gancho })) setEditando(false) }}
              >
                Mandar pra fila
              </button>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}
