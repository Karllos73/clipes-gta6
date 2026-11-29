import { useState } from 'react'
import { useEstado } from '../estado'
import { Topo, Vazio } from '../componentes/comum'
import { tempo } from '../rotulos'

// Monta o texto do próximo compilado a partir dos clipes aprovados.
// A renderização em si entra junto com a ponte do PC (etapa 3).
export default function Compilados() {
  const { estado } = useEstado()
  const candidatos = estado.fila.filter((f) => f.etapa === 'aprovado').sort((a, b) => b.n - a.n)
  const [sel, setSel] = useState<number[]>(() => candidatos.slice(0, 8).map((c) => c.n))
  const [titulo, setTitulo] = useState(`GTA 6: os momentos mais caóticos dos streamers BR (parte ${estado.numeracao.proximoCompilado})`)
  const escolhidos = candidatos.filter((c) => sel.includes(c.n)).sort((a, b) => a.n - b.n)
  let t = 0
  const capitulos = escolhidos.map((c) => {
    const ini = t
    t += c.duracao ?? 45
    return { ...c, ini }
  })
  const descricao = [
    titulo,
    '',
    ...capitulos.map((c) => `${tempo(c.ini)} ${c.gancho.replace(' | ', ' ').toLowerCase()} (${c.streamer})`),
    '',
    'Créditos: ' + [...new Set(escolhidos.map((c) => c.streamer))].join(', '),
    '#gta6 #gtavi #streamers',
  ].join('\n')

  return (
    <>
      <Topo titulo={`Compilado ${estado.numeracao.proximoCompilado} (YouTube horizontal)`} sub="Versão limpa: só áudio original, crédito pequeno e fade entre os cortes." />
      {candidatos.length === 0 ? (
        <div className="cartao"><Vazio>Os clipes aprovados na Revisão aparecem aqui para montar o compilado.</Vazio></div>
      ) : (
        <div className="grade g2">
          <section className="cartao">
            <h2>Clipes do compilado</h2>
            {candidatos.map((c) => (
              <label key={c.n} className="chk">
                <input type="checkbox" checked={sel.includes(c.n)} onChange={(e) => setSel((s) => (e.target.checked ? [...s, c.n] : s.filter((x) => x !== c.n)))} />
                <b>#{c.n}</b> {c.gancho.replace(' | ', ' ')} <span className="mini">({c.streamer}, {tempo(c.duracao)})</span>
              </label>
            ))}
            <div className="mini mt">Total aproximado: {tempo(t)}</div>
          </section>
          <section className="cartao">
            <h2>Título e descrição</h2>
            <input className="campo" style={{ width: '100%' }} value={titulo} onChange={(e) => setTitulo(e.target.value)} aria-label="Título" />
            <pre className="campo mt" style={{ whiteSpace: 'pre-wrap', margin: '16px 0 0' }}>{descricao}</pre>
            <button className="btn mt" onClick={() => navigator.clipboard?.writeText(descricao)}>Copiar descrição</button>
          </section>
        </div>
      )}
    </>
  )
}
