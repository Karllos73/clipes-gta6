import { useEffect, useState } from 'react'
import { linkVideo } from '../api'
import type { ItemFila, Rede } from '../../shared/tipos'
import { useEstado } from '../estado'
import { Topo, Vazio } from '../componentes/comum'
import { diaLocal, ESTILOS, REDES } from '../rotulos'

const CHECKLIST = [
  'Crédito do streamer aparece (texto pequeno)',
  'Sem cutscene pura, final ou spoiler',
  'Sem nudez ou crueldade animal',
  'Fonte em 1080p ou mais',
  'Legenda só com palavras-chave',
  'Sem tremida e sem congelar',
  'Edição diferente do último clipe (anti "não original")',
]

export default function Revisao() {
  const { estado } = useEstado()
  const fila = estado.fila.filter((f) => f.etapa === 'em revisão')
  const [sel, setSel] = useState<number | undefined>(undefined)
  const clipe = fila.find((f) => f.n === sel) ?? fila[0]

  if (!clipe) {
    return (
      <>
        <Topo titulo="Revisão" />
        <div className="cartao"><Vazio>Nada esperando revisão agora. Quando o PC terminar de renderizar, o clipe aparece aqui.</Vazio></div>
      </>
    )
  }

  return (
    <>
      <Topo titulo="Revisão" sub="Assista, confira o checklist e aprove. Aprovado vai para a agenda." />
      <div className="grade g-rev">
        <aside className="lista-sel">
          {fila.map((f) => (
            <button key={f.n} className={'item-sel' + (f.n === clipe.n ? ' ativo' : '')} onClick={() => setSel(f.n)}>
              <span className="miniatura" />
              <span>
                <b>#{f.n}</b>
                <div className="mini">{f.streamer} · {f.duracao ?? '?'}s</div>
              </span>
            </button>
          ))}
        </aside>
        <Detalhe key={clipe.n} clipe={clipe} />
      </div>
    </>
  )
}

function Detalhe({ clipe }: { clipe: ItemFila }) {
  const { acao, ocupado } = useEstado()
  const [checks, setChecks] = useState<boolean[]>(CHECKLIST.map(() => false))
  const loginStreamer = clipe.streamer.toLowerCase().replace(/\s+/g, '')
  const [legenda, setLegenda] = useState(
    clipe.legenda ?? `${clipe.gancho.replace(' | ', ' ').toLowerCase()} 😭 Créditos: ${clipe.streamer} (twitch.tv/${loginStreamer}) #gta6 #${loginStreamer} #gtavi #fyp`,
  )
  // social-media da nuvem: legenda própria de cada rede (se veio)
  const [legendas, setLegendas] = useState<Partial<Record<Rede, string>>>(clipe.legendas ?? {})
  const porRede = Object.keys(legendas).length > 0
  const [titulo, setTitulo] = useState(() => {
    if (clipe.tituloShorts) return clipe.tituloShorts
    const base = (clipe.legenda ?? clipe.gancho.replace(' | ', ' ').toLowerCase()).split(/créditos:/i)[0].replace(/#\S+/g, '').trim()
    return (base.slice(0, 90) + ' #shorts').trim()
  })
  const [nota, setNota] = useState('')
  const [redes, setRedes] = useState<Rede[]>(['tiktok', 'shorts', 'reels'])
  const amanha = new Date(Date.now() + 86400_000)
  const [dia, setDia] = useState(diaLocal(amanha))
  const [horaPost, setHoraPost] = useState('12:00')
  const [l1, l2] = clipe.gancho.split('|').map((s) => s.trim())
  const tudo = checks.every(Boolean)
  const [video, setVideo] = useState<string | null>(null)
  const [erroVideo, setErroVideo] = useState<string | null>(null)
  useEffect(() => {
    if (!clipe.arquivo?.startsWith('videos/')) return
    linkVideo(clipe.n).then((r) => setVideo(r.url)).catch((e) => setErroVideo(e instanceof Error ? e.message : String(e)))
  }, [clipe.n, clipe.arquivo, clipe.atualizadoEm])

  return (
    <>
      <div>
        {video ? (
          <video className="previa" src={video} controls playsInline />
        ) : (
          <div className="previa" aria-label="Prévia do clipe">
            <div className="gancho">{clipe.gancho.replace(' | ', ' ')}</div>
            <div className="cam"><div className="rosto" /></div>
            <div className="leg">{l1} {l2 && <em>{l2}</em>}</div>
            <div className="jogo" />
            <div className="credito">twitch.tv/{loginStreamer}</div>
          </div>
        )}
        <div className="linha mt" style={{ justifyContent: 'center' }}>
          <span className="selo s-roxo">{ESTILOS[clipe.estilo]}</span>
          <span className="mini">{clipe.duracao ?? '?'}s</span>
        </div>
        {erroVideo && <div className="mini mt" style={{ textAlign: 'center', color: 'var(--amarelo)' }}>{erroVideo}</div>}
        {clipe.nota && <div className="mini mt" style={{ textAlign: 'center', color: 'var(--amarelo)' }}>{clipe.nota}</div>}
      </div>

      <div className="pilha">
        <section className="cartao">
          <h2>Checklist</h2>
          {CHECKLIST.map((c, i) => (
            <label className="chk" key={c}>
              <input type="checkbox" checked={checks[i]} onChange={(e) => setChecks((cs) => cs.map((v, j) => (j === i ? e.target.checked : v)))} />
              {c}
            </label>
          ))}
        </section>
        <section className="cartao">
          <h2>Post</h2>
          {porRede ? (
            redes.map((r) => (
              <div key={r}>
                <label className="mini" htmlFor={`leg-${r}`} style={{ display: 'block', marginTop: 8 }}>Legenda do {REDES[r].nome}</label>
                <textarea id={`leg-${r}`} className="campo" value={legendas[r] ?? legenda} onChange={(e) => setLegendas((ls) => ({ ...ls, [r]: e.target.value }))} />
              </div>
            ))
          ) : (
            <>
              <label className="mini" htmlFor="leg">Legenda (vale para as redes marcadas)</label>
              <textarea id="leg" className="campo" value={legenda} onChange={(e) => setLegenda(e.target.value)} />
            </>
          )}
          {redes.includes('shorts') && (
            <>
              <label className="mini" htmlFor="tit" style={{ display: 'block', marginTop: 10 }}>
                Título do Shorts ({titulo.length}/100){titulo.length > 100 && <b style={{ color: 'var(--rosa, #ff3dbe)' }}> passou do limite</b>}
              </label>
              <input id="tit" className="campo" value={titulo} onChange={(e) => setTitulo(e.target.value)} style={{ width: '100%' }} />
              <div className="mini">No YouTube a legenda {porRede ? 'do Shorts' : 'acima'} vira a descrição.</div>
            </>
          )}
          <div className="linha mt">
            {(Object.keys(REDES) as Rede[]).map((r) => (
              <label key={r} className="chk">
                <input type="checkbox" checked={redes.includes(r)} onChange={(e) => setRedes((rs) => (e.target.checked ? [...rs, r] : rs.filter((x) => x !== r)))} />
                {REDES[r].nome}
              </label>
            ))}
          </div>
          <div className="linha mt">
            <label className="mini" htmlFor="dia">Postar em</label>
            <input id="dia" className="campo" type="date" value={dia} onChange={(e) => setDia(e.target.value)} />
            <input className="campo" type="time" value={horaPost} onChange={(e) => setHoraPost(e.target.value)} aria-label="Hora" />
            <span className="mini">(as redes saem com 30 min de intervalo)</span>
          </div>
          <div className="linha mt">
            <button
              className="btn ok"
              disabled={!tudo || !redes.length || ocupado || (redes.includes('shorts') && (!titulo.trim() || titulo.length > 100))}
              onClick={() => acao({ tipo: 'revisao.aprovar', n: clipe.n, legenda, legendas: porRede ? legendas : undefined, redes, tituloShorts: titulo, quando: new Date(`${dia}T${horaPost}:00-03:00`).toISOString() })}
            >
              ✓ Aprovar e agendar
            </button>
          </div>
          {!tudo && <div className="mini mt">Marque o checklist inteiro para aprovar.</div>}

          <label className="mini" htmlFor="nota" style={{ display: 'block', marginTop: 16 }}>Pedir para refazer</label>
          <textarea id="nota" className="campo" placeholder="Ex.: zoom no rosto entrou tarde, trocar a música" value={nota} onChange={(e) => setNota(e.target.value)} />
          <div className="linha mt">
            <button className="btn perigo" disabled={ocupado || !nota.trim()} onClick={() => acao({ tipo: 'revisao.refazer', n: clipe.n, nota })}>↺ Refazer</button>
            <button
              className="btn perigo"
              disabled={ocupado}
              onClick={() => {
                if (window.confirm(`Rejeitar e excluir o clipe #${clipe.n}? O vídeo sai do site e, no PC, vai para a pasta prontos/rejeitados.`))
                  acao({ tipo: 'revisao.rejeitar', n: clipe.n })
              }}
            >
              🗑 Rejeitar e excluir
            </button>
          </div>
        </section>
      </div>
    </>
  )
}
