import type { Tela } from '../App'
import { ESTILOS, FILA, type Etapa } from '../dados'
import { Barra, Topo } from '../componentes/comum'

const COLUNAS: Etapa[] = ['baixado', 'transcrevendo', 'renderizando', 'em revisão']

export default function Fila({ ir }: { ir: (t: Tela) => void }) {
  return (
    <>
      <Topo
        titulo="Fila de edição"
        sub="Cada clipe passa por transcrição (faster-whisper), rastreio do rosto e renderização no estilo escolhido."
        acoes={<button className="btn">Pausar fila</button>}
      />
      <div className="kanban">
        {COLUNAS.map((c) => {
          const itens = FILA.filter((f) => f.etapa === c)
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
                  <div className="mini">{f.streamer} · {f.duracao}s · {ESTILOS[f.estilo]}</div>
                  {c !== 'em revisão' && c !== 'baixado' && <Barra valor={f.progresso} />}
                  {c === 'em revisão' && <button className="btn peq prim" onClick={() => ir('revisao')}>Revisar</button>}
                  {c === 'baixado' && (
                    <select className="campo" defaultValue={f.estilo} aria-label="Estilo de edição">
                      {Object.entries(ESTILOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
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
