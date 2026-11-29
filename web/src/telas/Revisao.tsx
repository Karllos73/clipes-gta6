import { useState } from 'react'
import { ESTILOS, FILA } from '../dados'
import { Topo } from '../componentes/comum'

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
  const fila = FILA.filter((f) => f.etapa === 'em revisão')
  const [sel, setSel] = useState(fila[0]?.n)
  const [feitos, setFeitos] = useState<Record<number, 'aprovado' | 'refazer'>>({})
  const [checks, setChecks] = useState<boolean[]>(CHECKLIST.map(() => false))
  const clipe = fila.find((f) => f.n === sel)

  if (!clipe) return <Topo titulo="Revisão" sub="Nada esperando revisão agora." />

  const [l1, l2] = clipe.gancho.split('|').map((s) => s.trim())

  return (
    <>
      <Topo titulo="Revisão" sub="Assista, confira o checklist e aprove. Aprovado vai direto para a agenda." />
      <div className="grade g-rev">
        <aside className="lista-sel">
          {fila.map((f) => (
            <button key={f.n} className={'item-sel' + (f.n === sel ? ' ativo' : '')} onClick={() => { setSel(f.n); setChecks(CHECKLIST.map(() => false)) }}>
              <span className="miniatura" />
              <span>
                <b>#{f.n}</b> {feitos[f.n] && <span className={'selo ' + (feitos[f.n] === 'aprovado' ? 's-verde' : 's-amarelo')}>{feitos[f.n]}</span>}
                <div className="mini">{f.streamer} · {f.duracao}s</div>
              </span>
            </button>
          ))}
        </aside>

        <div>
          <div className="previa" aria-label="Prévia do clipe">
            <div className="gancho">{clipe.gancho.replace(' | ', ' ')}</div>
            <div className="cam"><div className="rosto" /></div>
            <div className="leg">{l1} {l2 && <em>{l2}</em>}</div>
            <div className="jogo" />
            <div className="play"><i /></div>
            <div className="credito">twitch.tv/{clipe.streamer.toLowerCase()}</div>
          </div>
          <div className="linha mt" style={{ justifyContent: 'center' }}>
            <span className="selo s-roxo">{ESTILOS[clipe.estilo]}</span>
            <span className="mini">{clipe.duracao}s · 1080x1920</span>
          </div>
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
            <h2>Texto do post</h2>
            <label className="mini" htmlFor="leg">Legenda (vale para as 3 redes)</label>
            <textarea id="leg" className="campo" defaultValue={`${clipe.gancho.replace(' | ', ' ').toLowerCase()} 😭 Créditos: ${clipe.streamer} (twitch.tv/${clipe.streamer.toLowerCase()}) #gta6 #${clipe.streamer.toLowerCase()} #gtavi #fyp`} />
            <label className="mini" htmlFor="nota" style={{ display: 'block', marginTop: 10 }}>Nota para refazer (opcional)</label>
            <textarea id="nota" className="campo" placeholder="Ex.: zoom no rosto entrou tarde, trocar a música" />
            <div className="linha mt">
              <button className="btn ok" disabled={!checks.every(Boolean)} onClick={() => setFeitos((f) => ({ ...f, [clipe.n]: 'aprovado' }))}>✓ Aprovar e agendar</button>
              <button className="btn perigo" onClick={() => setFeitos((f) => ({ ...f, [clipe.n]: 'refazer' }))}>↺ Refazer</button>
            </div>
            {!checks.every(Boolean) && <div className="mini mt">Marque o checklist inteiro para aprovar.</div>}
          </section>
        </div>
      </div>
    </>
  )
}
