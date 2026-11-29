import { useEffect, useState } from 'react'
import { useEstado } from './estado'
import Painel from './telas/Painel'
import Fontes from './telas/Fontes'
import Fila from './telas/Fila'
import Revisao from './telas/Revisao'
import Agenda from './telas/Agenda'
import Tendencias from './telas/Tendencias'
import Compilados from './telas/Compilados'
import Ajustes from './telas/Ajustes'

export type Tela = 'painel' | 'fontes' | 'fila' | 'revisao' | 'agenda' | 'tendencias' | 'compilados' | 'ajustes'

const MENU: { id: Tela; nome: string; ic: string }[] = [
  { id: 'painel', nome: 'Painel', ic: '◉' },
  { id: 'fontes', nome: 'Buscar VODs', ic: '⌕' },
  { id: 'fila', nome: 'Fila de edição', ic: '✂' },
  { id: 'revisao', nome: 'Revisão', ic: '▶' },
  { id: 'agenda', nome: 'Agenda e posts', ic: '▦' },
  { id: 'tendencias', nome: 'Tendências', ic: '↗' },
  { id: 'compilados', nome: 'Compilados', ic: '▭' },
  { id: 'ajustes', nome: 'Ajustes', ic: '⚙' },
]

function telaDaUrl(): Tela {
  const h = window.location.hash.replace('#', '') as Tela
  return MENU.some((m) => m.id === h) ? h : 'painel'
}

// PC conta como online se falou com o site nos últimos 3 minutos.
export function pcOnline(ultimo?: string) {
  return ultimo ? Date.now() - Date.parse(ultimo) < 3 * 60_000 : false
}

export default function App() {
  const [tela, setTela] = useState<Tela>(telaDaUrl)
  const { estado, sair } = useEstado()

  useEffect(() => {
    const ouvir = () => setTela(telaDaUrl())
    window.addEventListener('hashchange', ouvir)
    return () => window.removeEventListener('hashchange', ouvir)
  }, [])

  const ir = (t: Tela) => {
    window.location.hash = t
    window.scrollTo(0, 0)
  }

  const contagem: Partial<Record<Tela, number>> = {
    fontes: estado.fontes.filter((f) => f.estado === 'novo').length,
    revisao: estado.fila.filter((f) => f.etapa === 'em revisão').length,
  }
  const online = pcOnline(estado.pc.ultimoContato)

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
            {contagem[m.id] ? <span className="cont">{contagem[m.id]}</span> : null}
          </button>
        ))}
        <div className="lateral-rodape">
          <span className={'selo ' + (online ? 's-verde' : 's-cinza')}>● PC {online ? 'online' : 'offline'}</span>
          <div className="mini mt">Downloads e renderização rodam no PC (Downloads\clipes-gta6).</div>
          <button className="btn peq mt" onClick={sair}>Sair</button>
        </div>
      </nav>
      <main className="conteudo">
        {tela === 'painel' && <Painel ir={ir} />}
        {tela === 'fontes' && <Fontes />}
        {tela === 'fila' && <Fila ir={ir} />}
        {tela === 'revisao' && <Revisao />}
        {tela === 'agenda' && <Agenda />}
        {tela === 'tendencias' && <Tendencias ir={ir} />}
        {tela === 'compilados' && <Compilados />}
        {tela === 'ajustes' && <Ajustes />}
      </main>
    </div>
  )
}
