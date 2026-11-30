import { useEffect, useState } from 'react'
import type { Rede, Streamer } from '../../shared/tipos'
import { desconectar, statusContas, urlConectar } from '../api'
import { dataHora, REDES } from '../rotulos'
import { useEstado } from '../estado'
import { Topo } from '../componentes/comum'

const NOVO: Streamer = { login: '', nome: '', plataforma: 'twitch', prioridade: 'média', cam: '' }

export default function Ajustes() {
  const { estado, acao, ocupado } = useEstado()
  const [clipe, setClipe] = useState(String(estado.numeracao.proximoClipe))
  const [compilado, setCompilado] = useState(String(estado.numeracao.proximoCompilado))
  const [novo, setNovo] = useState<Streamer>(NOVO)

  return (
    <>
      <Topo titulo="Ajustes" sub="Só você usa este painel: uma senha só, sem cadastro." />
      <div className="grade g2">
        <section className="cartao">
          <h2>Numeração</h2>
          <div className="linha">
            <label className="mini" htmlFor="nc">Próximo clipe</label>
            <input id="nc" className="campo" type="number" value={clipe} onChange={(e) => setClipe(e.target.value)} style={{ width: 100 }} />
            <label className="mini" htmlFor="ncp">Próximo compilado</label>
            <input id="ncp" className="campo" type="number" value={compilado} onChange={(e) => setCompilado(e.target.value)} style={{ width: 80 }} />
            <button className="btn" disabled={ocupado} onClick={() => acao({ tipo: 'numeracao', proximoClipe: Number(clipe), proximoCompilado: Number(compilado) })}>Salvar</button>
          </div>
        </section>
        <section className="cartao">
          <h2>Quem edita os clipes da fila</h2>
          <div className="linha">
            <label className="chk">
              <input type="radio" name="modo" checked={(estado.modoEdicao ?? 'pc') === 'pc'} disabled={ocupado} onChange={() => acao({ tipo: 'modo.edicao', modo: 'pc' })} />
              Meu PC (agente ligado)
            </label>
            <label className="chk">
              <input type="radio" name="modo" checked={estado.modoEdicao === 'nuvem'} disabled={ocupado} onChange={() => acao({ tipo: 'modo.edicao', modo: 'nuvem' })} />
              Nuvem (PC desligado)
            </label>
          </div>
          <div className="mini mt">
            {estado.modoEdicao === 'nuvem'
              ? 'O GitHub baixa e transcreve, o Claude faz o roteiro de edição e o GitHub renderiza. Só Twitch (YouTube bloqueia downloads da nuvem). Leva algumas horas por clipe.'
              : 'O agente do PC baixa, edita e sobe. Pasta: C:\\Users\\Pichau\\Downloads\\clipes-gta6.'}
          </div>
        </section>
      </div>
      <Contas />
      <section className="cartao mt">
        <h2>Streamers acompanhados</h2>
        <div className="tabela-wrap">
          <table>
            <thead><tr><th>Streamer</th><th>Plataforma</th><th>Prioridade</th><th>Posição da cam</th><th /></tr></thead>
            <tbody>
              {estado.streamers.map((s) => (
                <tr key={s.login}>
                  <td><b>{s.nome}</b> <span className="mini">{s.login}</span></td>
                  <td>{s.plataforma}</td>
                  <td><span className={'selo ' + (s.prioridade === 'alta' ? 's-rosa' : s.prioridade === 'média' ? 's-ciano' : 's-cinza')}>{s.prioridade}</span></td>
                  <td className="mini">{s.cam}</td>
                  <td><button className="btn peq perigo" disabled={ocupado} onClick={() => acao({ tipo: 'streamer.remover', login: s.login })}>Remover</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3 className="mt">Adicionar streamer</h3>
        <div className="linha">
          <input className="campo" placeholder="login (ex.: cellbit)" value={novo.login} onChange={(e) => setNovo({ ...novo, login: e.target.value.toLowerCase().trim() })} aria-label="Login" />
          <input className="campo" placeholder="Nome" value={novo.nome} onChange={(e) => setNovo({ ...novo, nome: e.target.value })} aria-label="Nome" />
          <select className="campo" value={novo.plataforma} onChange={(e) => setNovo({ ...novo, plataforma: e.target.value as Streamer['plataforma'] })} aria-label="Plataforma">
            <option value="twitch">twitch</option><option value="kick">kick</option><option value="youtube">youtube</option>
          </select>
          <select className="campo" value={novo.prioridade} onChange={(e) => setNovo({ ...novo, prioridade: e.target.value as Streamer['prioridade'] })} aria-label="Prioridade">
            <option value="alta">alta</option><option value="média">média</option><option value="baixa">baixa</option>
          </select>
          <input className="campo" placeholder="Posição da cam" value={novo.cam} onChange={(e) => setNovo({ ...novo, cam: e.target.value })} aria-label="Posição da cam" />
          <button
            className="btn"
            disabled={ocupado || !novo.login || !novo.nome}
            onClick={async () => { if (await acao({ tipo: 'streamer.salvar', streamer: novo })) setNovo(NOVO) }}
          >
            Adicionar
          </button>
        </div>
      </section>
    </>
  )
}

const PASSO: Record<Rede, string> = {
  shorts: 'Precisa de GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET no Vercel. Até o Google aprovar o app, os vídeos sobem como privados.',
  reels: 'Precisa de META_APP_ID, META_APP_SECRET e META_CONFIG_ID no Vercel (login unificado). A conta do Instagram tem que ser profissional.',
  tiktok: 'Precisa de TIKTOK_CLIENT_KEY e TIKTOK_CLIENT_SECRET no Vercel. Até o TikTok aprovar o app, os posts ficam só para você.',
}

function Contas() {
  const { estado, recarregar } = useEstado()
  const [config, setConfig] = useState<Record<string, boolean> | null>(null)
  const [erro, setErro] = useState('')
  useEffect(() => {
    statusContas().then((r) => setConfig(r.configurado)).catch((e) => setErro(String(e.message ?? e)))
  }, [])
  return (
    <section className="cartao mt">
      <h2>Contas para postar sozinho</h2>
      <div className="mini">Com a conta conectada, o post aprovado sai no horário marcado, mesmo com o PC desligado.</div>
      {erro && <div className="alerta">⚠ {erro}</div>}
      <div className="grade g3 mt">
        {(Object.keys(REDES) as Rede[]).map((r) => {
          const conta = estado.contas?.[r]
          const pronto = config?.[r]
          return (
            <div key={r} className="cartao">
              <b>{REDES[r].nome}</b>
              {conta ? (
                <>
                  <div className="s-verde mt">● Conectada{conta.nome ? `: ${conta.nome}` : ''}</div>
                  <div className="mini">desde {dataHora(conta.conectadoEm)}</div>
                  <button className="btn peq perigo mt" onClick={async () => { await desconectar(r).catch(() => {}); recarregar() }}>Desconectar</button>
                </>
              ) : pronto ? (
                <a className="btn ok mt" href={urlConectar(r)}>Conectar conta</a>
              ) : (
                <div className="mini mt">{config ? PASSO[r] : 'Verificando…'}</div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
