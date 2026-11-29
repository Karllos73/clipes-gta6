import { useState } from 'react'
import type { Post, Rede } from '../../shared/tipos'
import { useEstado } from '../estado'
import { SeloRede, Topo, mil } from '../componentes/comum'
import { diaLocal, FUSO, hora, REDES } from '../rotulos'

const ESTADO_COR = { agendado: 's-ciano', postado: 's-verde', falhou: 's-vermelho', manual: 's-amarelo' } as const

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
            <div className="mt sutil">Postagem manual por enquanto: o post fica "manual" com a legenda pronta pra copiar. A postagem automática entra na etapa 4.</div>
          </section>
        ))}
      </div>
    </>
  )
}

function DetalhePost({ p, fechar }: { p: Post; fechar: () => void }) {
  const { acao, ocupado } = useEstado()
  const [views, setViews] = useState(p.views ? String(p.views) : '')
  const [copiado, setCopiado] = useState(false)
  return (
    <section className="cartao mt" aria-label={`Post do clipe ${p.n}`}>
      <div className="linha entre">
        <h2>#{p.n} no {REDES[p.rede].nome}</h2>
        <button className="btn peq" onClick={fechar}>Fechar</button>
      </div>
      <pre className="campo" style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{p.legenda}</pre>
      <div className="linha mt">
        <button className="btn" onClick={() => navigator.clipboard?.writeText(p.legenda).then(() => setCopiado(true))}>{copiado ? 'Copiado ✓' : 'Copiar legenda'}</button>
        <input className="campo" type="number" min={0} placeholder="Views" value={views} onChange={(e) => setViews(e.target.value)} style={{ width: 110 }} aria-label="Views" />
        <button className="btn ok" disabled={ocupado} onClick={() => acao({ tipo: 'post.estado', id: p.id, estado: 'postado', views: views ? Number(views) : undefined })}>Marcar postado</button>
        <button className="btn" disabled={ocupado} onClick={() => acao({ tipo: 'post.estado', id: p.id, estado: 'falhou' })}>Falhou</button>
        <button className="btn perigo" disabled={ocupado} onClick={async () => { if (await acao({ tipo: 'post.remover', id: p.id })) fechar() }}>Remover</button>
      </div>
    </section>
  )
}
