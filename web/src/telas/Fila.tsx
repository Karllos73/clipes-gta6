import type { Tela } from '../App'
import type { Estilo, Etapa } from '../../shared/tipos'
import { useEstado } from '../estado'
import { Barra, Topo } from '../componentes/comum'
import { ESTILOS, tempo } from '../rotulos'

const COLUNAS: Etapa[] = ['baixando', 'baixado', 'transcrevendo', 'renderizando', 'em revisão']

export default function Fila({ ir }: { ir: (t: Tela) => void }) {
  const { estado, acao, ocupado } = useEstado()
  return (
    <>
      <Topo
        titulo="Fila de edição"
        sub={
          estado.modoEdicao === 'nuvem'
            ? 'Modo nuvem: o GitHub baixa e transcreve, o Claude escreve o roteiro de edição e o GitHub renderiza. Leva algumas horas por clipe.'
            : 'O PC pega cada clipe daqui, baixa, transcreve, rastreia o rosto e renderiza no estilo escolhido.'
        }
      />
      <div className="kanban" style={{ gridTemplateColumns: `repeat(${COLUNAS.length}, minmax(210px, 1fr))` }}>
        {COLUNAS.map((c) => {
          const itens = estado.fila.filter((f) => f.etapa === c)
          return (
            <section key={c} className="coluna">
              <h3>{c} <span>{itens.length}</span></h3>
              {itens.map((f) => (
                <article key={f.n} className="card-clipe">
                  <div className="linha entre">
                    <span className="n">#{f.n}</span>
                    <span className="selo s-roxo">{f.estilo}</span>
                  </div>
                  <b>{f.gancho.replace(' | ', ' ')}</b>
                  <div className="mini">{f.streamer} · {tempo(f.duracao)} · {ESTILOS[f.estilo]}</div>
                  {f.nota && <div className="mini" style={{ color: 'var(--amarelo)' }}>Ajuste: {f.nota}</div>}
                  {(c === 'transcrevendo' || c === 'renderizando') && <Barra valor={f.progresso} />}
                  {c === 'em revisão' && <button className="btn peq prim" onClick={() => ir('revisao')}>Revisar</button>}
                  {(c === 'baixando' || c === 'baixado') && (
                    <div className="linha">
                      <select
                        className="campo"
                        value={f.estilo}
                        disabled={ocupado}
                        aria-label="Estilo de edição"
                        onChange={(e) => acao({ tipo: 'fila.atualizar', n: f.n, campos: { estilo: e.target.value as Estilo } })}
                      >
                        {Object.entries(ESTILOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                      <button className="btn peq perigo" disabled={ocupado} onClick={() => acao({ tipo: 'fila.remover', n: f.n })}>Tirar</button>
                    </div>
                  )}
                </article>
              ))}
            </section>
          )
        })}
      </div>

      <section className="cartao mt">
        <h2>Receita de edição padrão</h2>
        <div className="grade g3">
          <div>
            <h3>Câmera</h3>
            <div className="sutil">Webcam em destaque em cima, zoom seguindo o rosto, zooms totais rápidos no impacto.</div>
          </div>
          <div>
            <h3>Legenda</h3>
            <div className="sutil">Grande, mais pra cima, só palavras-chave. Tema do vídeo só nos primeiros 3 segundos.</div>
          </div>
          <div>
            <h3>Som e efeitos</h3>
            <div className="sutil">SFX goofy, música em alta no TikTok, clarões brancos e coloridos. Sem tremida e sem congelar.</div>
          </div>
        </div>
      </section>
    </>
  )
}
