import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Acao, Estado } from '../shared/tipos'
import { buscarEstado, enviarAcao, entrar, NaoLogado, sair } from './api'

type Ctx = {
  estado: Estado
  acao: (a: Acao) => Promise<boolean>
  ocupado: boolean
  recarregar: () => void
  sair: () => void
}

const Contexto = createContext<Ctx | null>(null)

export function useEstado(): Ctx {
  const c = useContext(Contexto)
  if (!c) throw new Error('useEstado fora do Provedor')
  return c
}

export function Provedor({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado | null>(null)
  const [precisaLogin, setPrecisaLogin] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [ocupado, setOcupado] = useState(false)

  const tratar = useCallback((e: unknown) => {
    if (e instanceof NaoLogado) setPrecisaLogin(true)
    else setErro(e instanceof Error ? e.message : String(e))
  }, [])

  const recarregar = useCallback(() => {
    buscarEstado().then((s) => { setEstado(s); setPrecisaLogin(false) }).catch(tratar)
  }, [tratar])

  useEffect(() => {
    recarregar()
    const t = setInterval(() => document.visibilityState === 'visible' && recarregar(), 30_000)
    return () => clearInterval(t)
  }, [recarregar])

  const acao = useCallback(async (a: Acao) => {
    setOcupado(true)
    setErro(null)
    try {
      setEstado(await enviarAcao(a))
      return true
    } catch (e) {
      tratar(e)
      return false
    } finally {
      setOcupado(false)
    }
  }, [tratar])

  if (precisaLogin) return <Login aoEntrar={recarregar} />
  if (!estado) return <div className="centro">{erro ? <div className="alerta">⚠ {erro}</div> : <span className="sutil">Carregando…</span>}</div>

  return (
    <Contexto.Provider value={{ estado, acao, ocupado, recarregar, sair: () => { sair(); setPrecisaLogin(true) } }}>
      {erro && (
        <div className="aviso-erro" role="alert">
          ⚠ {erro} <button className="btn peq" onClick={() => setErro(null)}>Fechar</button>
        </div>
      )}
      {children}
    </Contexto.Provider>
  )
}

function Login({ aoEntrar }: { aoEntrar: () => void }) {
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [indo, setIndo] = useState(false)
  return (
    <div className="centro">
      <form
        className="cartao login"
        onSubmit={async (e) => {
          e.preventDefault()
          setIndo(true)
          setErro(null)
          try {
            await entrar(senha)
            aoEntrar()
          } catch (err) {
            setErro(err instanceof Error ? err.message : 'Erro')
          } finally {
            setIndo(false)
          }
        }}
      >
        <div className="marca"><div className="marca-sol" aria-hidden /><b>AnalogVice</b></div>
        <label className="mini" htmlFor="senha">Senha do painel</label>
        <input id="senha" className="campo" type="password" autoFocus value={senha} onChange={(e) => setSenha(e.target.value)} />
        {erro && <div className="mini" style={{ color: 'var(--vermelho)' }}>{erro}</div>}
        <button className="btn prim" disabled={indo || !senha}>{indo ? 'Entrando…' : 'Entrar'}</button>
      </form>
    </div>
  )
}
