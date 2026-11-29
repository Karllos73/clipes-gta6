import { useState } from 'react'
import { RESUMO } from '../dados'
import { Topo } from '../componentes/comum'

const CANDIDATOS = [
  { n: 190, titulo: 'O carro prendeu o alanzoka e saiu dirigindo sozinho', streamer: 'alanzoka', seg: 43 },
  { n: 191, titulo: 'Coringa revoltado por ter que jogar de Lucia', streamer: 'Coringa', seg: 29 },
  { n: 192, titulo: 'A yayah achou o carro do Brian', streamer: 'yayahuz', seg: 42 },
  { n: 193, titulo: '"Vamos pular junto, bebê"', streamer: 'alanzoka', seg: 41 },
  { n: 194, titulo: 'Plano B do alanzoka na fuga', streamer: 'alanzoka', seg: 51 },
]

const tempo = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export default function Compilados() {
  const [sel, setSel] = useState<number[]>(CANDIDATOS.map((c) => c.n))
  const escolhidos = CANDIDATOS.filter((c) => sel.includes(c.n))
  let t = 0
  const capitulos = escolhidos.map((c) => {
    const ini = t
    t += c.seg
    return { ...c, ini }
  })

  return (
    <>
      <Topo
        titulo={`Compilado ${RESUMO.proximoCompilado} (YouTube horizontal)`}
        sub="Versão limpa: só áudio original, crédito pequeno e fade entre os cortes."
        acoes={<button className="btn prim" disabled={escolhidos.length < 3}>Renderizar no PC</button>}
      />
      <div className="grade g2">
        <section className="cartao">
          <h2>Clipes do compilado</h2>
          {CANDIDATOS.map((c) => (
            <label key={c.n} className="chk">
              <input type="checkbox" checked={sel.includes(c.n)} onChange={(e) => setSel((s) => (e.target.checked ? [...s, c.n] : s.filter((x) => x !== c.n)))} />
              <b>#{c.n}</b> {c.titulo} <span className="mini">({c.streamer}, {c.seg}s)</span>
            </label>
          ))}
          <div className="mini mt">Total: {tempo(t)}</div>
        </section>
        <section className="cartao">
          <h2>Descrição gerada</h2>
          <label className="mini" htmlFor="tit">Título</label>
          <input id="tit" className="campo" style={{ width: '100%' }} defaultValue="GTA 6: os momentos mais caóticos dos streamers BR (parte 5)" />
          <h3 className="mt">Capítulos</h3>
          <pre className="campo" style={{ whiteSpace: 'pre-wrap', margin: 0 }}>
            {capitulos.map((c) => `${tempo(c.ini)} ${c.titulo} (${c.streamer})`).join('\n')}
          </pre>
          <h3 className="mt">Créditos</h3>
          <div className="sutil">{[...new Set(escolhidos.map((c) => c.streamer))].join(', ')}</div>
          <h3 className="mt">Thumbnail</h3>
          <div style={{ aspectRatio: '16 / 9', borderRadius: 10, background: 'linear-gradient(135deg, var(--rosa), var(--roxo))', display: 'grid', placeItems: 'center', fontFamily: 'Impact, sans-serif', fontSize: 28, WebkitTextStroke: '1.5px #000' }}>
            CAOS NO GTA 6
          </div>
        </section>
      </div>
    </>
  )
}
