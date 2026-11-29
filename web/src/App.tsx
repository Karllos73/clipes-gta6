import { useEffect, useState } from 'react'
import { FILA, FONTES, RESUMO } from './dados'
import Painel from './telas/Painel'
import Fontes from './telas/Fontes'
import Fila from './telas/Fila'
import Revisao from './telas/Revisao'
import Agenda from './telas/Agenda'
import Tendencias from './telas/Tendencias'
import Compilados from './telas/Compilados'
import Ajustes from './telas/Ajustes'

export type Tela = 'painel' | 'fontes' | 'fila' | 'revisao' | 'agenda' | 'tendencias' | 'compilados' | 'ajustes'

const MENU: { id: Tela; nome: string; ic: string; cont?: number }[] = [
  { id: 'painel', nome: 'Painel', ic: '◉' },
  { id: 'fontes', nome: 'Buscar VODs', ic: '⌕', cont: FONTES.filter((f) => f.estado === 'novo').length },
  { id: 'fila', nome: 'Fila de edição', ic: '✂' },
  { id: 'revisao', nome: 'Revisão', ic: '▶', cont: FILA.filter((f) => f.etapa === 'em revisão').length },
  { id: 'agenda', nome: 'Agenda e posts', ic: '▦' },
  { id: 'tendencias', nome: 'Tendências', ic: '↗' },
  { id: 'compilados', nome: 'Compilados', ic: '▭' },
  { id: 'ajustes', nome: 'Ajustes', ic: '⚙' },
]

function telaDaUrl(): Tela {
  const h = window.location.hash.replace('#', '') as Tela
  return MENU.some((m) => m.id === h) ? h : 'painel'
}

export default function App() {
  const [tela, setTela] = useState<Tela>(telaDaUrl)

  useEffect(() => {
    const ouvir = () => setTela(telaDaUrl())
    window.addEventListener('hashchange', ouvir)
    return () => window.removeEventListener('hashchange', ouvir)
  }, [])

  const ir = (t: Tela) => {
    window.location.hash = t
    window.scrollTo(0, 0)
  }

  return (
    <div className="app">
      <nav className="lateral" aria-label="Menu principal">
        <div className="marca">
          <div className="marca-sol" aria-hidden />
          <div>
            <b>AnalogVice</b>
            <small>Painel de clipes GTA VI</small>
          </div>
        </div>
        {MENU.map((m) => (
          <button key={m.id} className={'nav-item' + (tela === m.id ? ' ativo' : '')} onClick={() => ir(m.id)}>
            <span className="ic" aria-hidden>{m.ic}</span>
            {m.nome}
            {m.cont ? <span className="cont">{m.cont}</span> : null}
          </button>
        ))}
        <div className="lateral-rodape">
          <div className="linha">
            <span className={'selo ' + (RESUMO.pcOnline ? 's-verde' : 's-vermelho')}>● PC {RESUMO.pcOnline ? 'online' : 'offline'}</span>
          </div>
          <div className="mini mt">Downloads e renderização rodam no PC (Downloads\clipes-gta6).</div>
        </div>
      </nav>
      <main className="conteudo">
        {tela === 'painel' && <Painel ir={ir} />}
        {tela === 'fontes' && <Fontes />}
        {tela === 'fila' && <Fila ir={ir} />}
        {tela === 'revisao' && <Revisao />}
        {tela === 'agenda' && <Agenda />}
        {tela === 'tendencias' && <Tendencias />}
        {tela === 'compilados' && <Compilados />}
        {tela === 'ajustes' && <Ajustes />}
      </main>
    </div>
  )
}
