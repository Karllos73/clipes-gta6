import { useState } from 'react'
import type { Post, Rede } from '../../shared/tipos'
import { useEstado } from '../estado'
import { SeloRede, Topo, mil } from '../componentes/comum'
import { diaLocal, FUSO, hora, REDES } from '../rotulos'
import { postarAgora } from '../api'
import TiktokPostar from './TiktokPostar'

const ESTADO_COR = { agendado: 's-ciano', postando: 's-roxo', postado: 's-verde', falhou: 's-vermelho', manual: 's-amarelo' } as const

// Segunda-feira da semana (no fuso de Fortaleza), deslocada por `semanas`.
function diasDaSemana(semanas: number): Date[] {
  const hoje = new Date(diaLocal(new Date()) + 'T12:00:00-03:00')
  const dow = (hoje.getUTCDay() + 6) % 7
  const seg = new Date(hoje.getTime() - dow * 86400_000 + semanas * 7 * 86400_000)
  return Array.from({ length: 7 }, (_, i) => new Date(seg.getTime() + i * 86400_000))
}

export default function Agenda() {
  const { estado } = useEstado()
  const [rede, setRede] = useState<Rede | 'todas'>('todas')
  const [semana, setSemana] = useState(0)
  const [aberto, setAberto] = useState<string | null>(null)
  const dias = diasDaSemana(semana)
  const hojeStr = diaLocal(new Date())
  const posts = estado.posts.filter((p) => rede === 'todas' || p.rede === rede).sort((a, b) => a.quando.localeCompare(b.quando))
  const fmt = (d: Date) => d.toLocaleDateString('pt-BR', { timeZone: FUSO, day: '2-digit', month: '2-digit' })
  const post = estado.posts.find((p) => p.id === aberto)

  return (
    <>
      <Topo
        titulo="Agenda e postagem"
        sub={`Semana de ${fmt(dias[0])} a ${fmt(dias[6])}. Horários de Fortaleza.`}
        acoes={
          <>
            <button className="btn" onClick={() => setSemana((s) => s - 1)}>‹ Anterior</button>
            <button className="btn" onClick={() => setSemana(0)}>Hoje</button>
            <button className="btn" onClick={() => setSemana((s) => s + 1)}>Próxima ›</button>
          </>
        }
      />
      <div className="linha" style={{ marginBottom: 14 }}>
        <div className="abas">
          <button className={'aba' + (rede === 'todas' ? ' ativa' : '')} onClick={() => setRede('todas')}>Todas</button>
          {(Object.keys(REDES) as Rede[]).map((r) => (
            <button key={r} className={'aba' + (rede === r ? ' ativa' : '')} onClick={() => setRede(r)}>{REDES[r].nome}</button>
          ))}
        </div>
        <span className="mini"><span className="s-ciano">●</span> agendado · <span className="s-verde">●</span> postado · <span className="s-amarelo">●</span> manual (você posta) · <span className="s-vermelho">●</span> falhou</span>
      </div>

      <div className="agenda">
        {dias.map((d) => {
          const chave = diaLocal(d)
          const doDia = posts.filter((p) => diaLocal(new Date(p.quando)) === chave)
          return (
            <section key={chave} className={'dia' + (chave === hojeStr ? ' hoje' : '')}>
              <h3>{d.toLocaleDateString('pt-BR', { timeZone: FUSO, weekday: 'short', day: '2-digit', month: '2-digit' })}</h3>
              {doDia.map((p) => (
                <button key={p.id} className="post" style={{ ['--cor' as string]: REDES[p.rede].cor, width: '100%', textAlign: 'left', cursor: 'pointer', border: 0, color: 'inherit' }} onClick={() => setAberto(p.id)}>
                  <b>#{p.n} · {hora(p.quando)}</b>
                  <span className="sutil">{REDES[p.rede].nome}</span>
                  <span className={'selo ' + ESTADO_COR[p.estado]} style={{ alignSelf: 'flex-start' }}>{p.estado}{p.views ? ` · ${mil(p.views)}` : ''}</span>
                </button>
              ))}
            </section>
          )
        })}
      </div>

      {post && <DetalhePost key={post.id} p={post} fechar={() => setAberto(null)} />}

      <div className="grade g3 mt">
        {(Object.keys(REDES) as Rede[]).map((r) => (
          <section key={r} className="cartao">
            <SeloRede rede={r} />
            <div className="mt sutil">
              {estado.contas?.[r]
                ? `Conta conectada${estado.contas[r]?.nome ? ` (${estado.contas[r]?.nome})` : ''}: posta sozinho no horário.`
                : 'Sem conta conectada: o post fica "manual" com a legenda pronta. Conecte em Ajustes.'}
            </div>
          </section>
        ))}
      </div>
    </>
  )
}

function DetalhePost({ p, fechar }: { p: Post; fechar: () => void }) {
  const { estado, acao, ocupado, recarregar } = useEstado()
  const [views, setViews] = useState(p.views ? String(p.views) : '')
  const [copiado, setCopiado] = useState(false)
  const [quando, setQuando] = useState(() => {
    const d = new Date(new Date(p.quando).getTime() - 3 * 3600_000)
    return d.toISOString().slice(0, 16)
  })
  const [enviando, setEnviando] = useState(false)
  const [msg, setMsg] = useState('')
  const conectada = !!estado.contas?.[p.rede]
  async function postar() {
    setEnviando(true)
    setMsg('')
    try {
      await postarAgora(p.id)
      setMsg('Enviado.')
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e))
    } finally {
      setEnviando(false)
      recarregar()
    }
  }
  return (
    <section className="cartao mt" aria-label={`Post do clipe ${p.n}`}>
      <div className="linha entre">
        <h2>#{p.n} no {REDES[p.rede].nome} <span className={'selo ' + ESTADO_COR[p.estado]}>{p.estado}</span></h2>
        <button className="btn peq" onClick={fechar}>Fechar</button>
      </div>
      {p.erro && <div className="alerta">⚠ {p.erro}</div>}
      {p.aviso && <div className="alerta">ℹ {p.aviso}</div>}
      {p.link && <div className="mt"><a href={p.link} target="_blank" rel="noreferrer">Abrir o post ↗</a></div>}
      {p.titulo && <div className="mt"><span className="mini">Título:</span> <b>{p.titulo}</b></div>}
      <pre className="campo" style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{p.legenda}</pre>
      {p.rede === 'tiktok' && conectada && <TiktokPostar p={p} duracao={estado.fila.find((f) => f.n === p.n)?.duracao} />}
      <div className="linha mt">
        <button className="btn" onClick={() => navigator.clipboard?.writeText(p.legenda).then(() => setCopiado(true))}>{copiado ? 'Copiado ✓' : 'Copiar legenda'}</button>
        {conectada && p.estado !== 'postado' && (
          <button className="btn ok" disabled={enviando || p.estado === 'postando' || (p.rede === 'tiktok' && !p.tiktok?.privacidade)} title={p.rede === 'tiktok' && !p.tiktok?.privacidade ? 'Salve as opções do TikTok primeiro' : undefined} onClick={postar}>{enviando ? 'Postando…' : 'Postar agora'}</button>
        )}
        <input className="campo" type="number" min={0} placeholder="Views" value={views} onChange={(e) => setViews(e.target.value)} style={{ width: 110 }} aria-label="Views" />
        <button className="btn" disabled={ocupado} onClick={() => acao({ tipo: 'post.estado', id: p.id, estado: 'postado', views: views ? Number(views) : undefined })}>Marcar postado</button>
        <button className="btn" disabled={ocupado} onClick={() => acao({ tipo: 'post.estado', id: p.id, estado: 'falhou' })}>Falhou</button>
        <button className="btn perigo" disabled={ocupado} onClick={async () => { if (await acao({ tipo: 'post.remover', id: p.id })) fechar() }}>Remover</button>
      </div>
      {p.estado !== 'postado' && (
        <div className="linha mt">
          <label className="mini" htmlFor={'q' + p.id}>Novo horário (Fortaleza)</label>
          <input id={'q' + p.id} className="campo" type="datetime-local" value={quando} onChange={(e) => setQuando(e.target.value)} />
          <button className="btn" disabled={ocupado || !quando} onClick={() => acao({ tipo: 'post.reagendar', id: p.id, quando: new Date(quando + ':00-03:00').toISOString() })}>Reagendar</button>
        </div>
      )}
      {msg && <div className="mini mt">{msg}</div>}
    </section>
  )
}
