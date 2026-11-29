import type { ReactNode } from 'react'
import type { Rede } from '../../shared/tipos'
import { REDES } from '../rotulos'

export function Topo({ titulo, sub, acoes }: { titulo: string; sub?: string; acoes?: ReactNode }) {
  return (
    <header className="topo">
      <div>
        <h1>{titulo}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {acoes && <div className="linha">{acoes}</div>}
    </header>
  )
}

export function SeloRede({ rede }: { rede: Rede }) {
  const r = REDES[rede]
  return (
    <span className="selo" style={{ color: r.cor }}>
      {r.nome}
    </span>
  )
}

export function Barra({ valor }: { valor: number }) {
  return (
    <div className="barra" role="progressbar" aria-valuenow={valor} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ width: `${valor}%` }} />
    </div>
  )
}

export const mil = (n: number) =>
  n >= 1_000_000 ? (n / 1_000_000).toFixed(1).replace('.', ',') + ' mi' : n >= 1000 ? Math.round(n / 1000) + ' mil' : String(n)

export function Vazio({ children }: { children: ReactNode }) {
  return <div className="vazio">{children}</div>
}
