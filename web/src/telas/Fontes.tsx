import { useState } from 'react'
import { FONTES, STREAMERS, type Fonte } from '../dados'
import { Topo, mil } from '../componentes/comum'

const PERIODOS = ['Últimas 24h', 'Últimos 7 dias', 'Desde o lançamento']

export default function Fontes() {
  const [fontes, setFontes] = useState<Fonte[]>(FONTES)
  const [streamer, setStreamer] = useState('todos')
  const [periodo, setPeriodo] = useState(PERIODOS[0])
  const [link, setLink] = useState('')
  const [so1080, setSo1080] = useState(true)

  const visiveis = fontes.filter(
    (f) => (streamer === 'todos' || f.streamer === streamer) && (!so1080 || f.resolucao >= 1080 || f.estado !== 'novo'),
  )

  const mudar = (id: string, estado: Fonte['estado']) =>
    setFontes((fs) => fs.map((f) => (f.id === id ? { ...f, estado } : f)))

  const adicionarLink = () => {
    if (!link.trim()) return
    setFontes((fs) => [
      { id: 'drive-' + Date.now(), streamer: '?', titulo: 'Link do Google Drive (a identificar)', origem: 'drive', duracao: '—', resolucao: 1080, data: 'agora', views: 0, categoria: 'humor', alertas: ['Conferir conteúdo'], estado: 'novo' },
      ...fs,
    ])
    setLink('')
  }

  return (
    <>
      <Topo
        titulo="Buscar VODs e clipes"
        sub="Clipes da Twitch e Kick dos streamers que você acompanha, mais os links que você manda pelo Drive."
        acoes={<button className="btn prim">⟳ Buscar agora</button>}
      />

      <div className="grade g-2-1">
        <section className="cartao">
          <div className="linha" style={{ marginBottom: 14 }}>
            <select className="campo" value={streamer} onChange={(e) => setStreamer(e.target.value)} aria-label="Streamer">
              <option value="todos">Todos os streamers</option>
              {STREAMERS.map((s) => <option key={s.login} value={s.nome}>{s.nome}</option>)}
            </select>
            <div className="abas">
              {PERIODOS.map((p) => (
                <button key={p} className={'aba' + (p === periodo ? ' ativa' : '')} onClick={() => setPeriodo(p)}>{p}</button>
              ))}
            </div>
            <label className="chk"><input type="checkbox" checked={so1080} onChange={(e) => setSo1080(e.target.checked)} /> Só 1080p ou mais</label>
          </div>

          <div className="tabela-wrap">
            <table>
              <thead>
                <tr><th>Clipe</th><th>Tipo</th><th>Qualidade</th><th>Views</th><th>Alertas</th><th /></tr>
              </thead>
              <tbody>
                {visiveis.map((f) => (
                  <tr key={f.id} className={f.estado === 'descartado' ? 'apagado' : ''}>
                    <td>
                      <div>{f.titulo}</div>
                      <div className="mini">{f.streamer} · {f.origem} · {f.duracao} · {f.data}</div>
                    </td>
                    <td><span className="selo s-roxo">{f.categoria}</span></td>
                    <td><span className={'selo ' + (f.resolucao >= 1080 ? 's-verde' : 's-vermelho')}>{f.resolucao}p</span></td>
                    <td>{f.views ? mil(f.views) : '—'}</td>
                    <td>
                      {f.alertas.length === 0
                        ? <span className="mini">nenhum</span>
                        : f.alertas.map((a) => <span key={a} className="selo s-amarelo" style={{ marginRight: 4 }}>{a}</span>)}
                    </td>
                    <td>
                      {f.estado === 'novo' ? (
                        <div className="linha" style={{ flexWrap: 'nowrap' }}>
                          <button className="btn peq ok" disabled={f.resolucao < 1080} onClick={() => mudar(f.id, 'na fila do PC')}>Baixar no PC</button>
                          <button className="btn peq" onClick={() => mudar(f.id, 'descartado')}>Descartar</button>
                        </div>
                      ) : (
                        <span className={'selo ' + (f.estado === 'descartado' ? 's-cinza' : f.estado === 'baixado' ? 's-verde' : 's-ciano')}>{f.estado}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="pilha">
          <section className="cartao">
            <h2>Mandar link do Drive</h2>
            <p className="mini" style={{ marginTop: 0 }}>Sem PC? Baixe no celular, suba no Drive com "qualquer pessoa com o link" e cole aqui.</p>
            <div className="linha" style={{ flexWrap: 'nowrap' }}>
              <input className="campo" style={{ flex: 1 }} placeholder="https://drive.google.com/file/d/..." value={link} onChange={(e) => setLink(e.target.value)} />
              <button className="btn" onClick={adicionarLink}>Adicionar</button>
            </div>
          </section>
          <section className="cartao">
            <h2>Regras automáticas</h2>
            <div className="pilha" style={{ gap: 6 }}>
              <label className="chk"><input type="checkbox" defaultChecked /> Bloquear abaixo de 1080p</label>
              <label className="chk"><input type="checkbox" defaultChecked /> Bloquear antes de 19/11 (early access)</label>
              <label className="chk"><input type="checkbox" defaultChecked /> Marcar cutscene, final e spoiler</label>
              <label className="chk"><input type="checkbox" defaultChecked /> Marcar nudez e crueldade animal</label>
              <label className="chk"><input type="checkbox" defaultChecked /> Priorizar humor e ação</label>
            </div>
          </section>
          <section className="cartao">
            <h2>Fila de download do PC</h2>
            <div className="mini">{fontes.filter((f) => f.estado === 'na fila do PC').length} clipe(s) esperando o PC baixar com yt-dlp.</div>
          </section>
        </div>
      </div>
    </>
  )
}
