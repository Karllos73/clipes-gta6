import { useState } from 'react'
import { POSTS, REDES, SEMANA, type Rede } from '../dados'
import { SeloRede, Topo, mil } from '../componentes/comum'

const ESTADO_COR = { agendado: 's-ciano', postado: 's-verde', falhou: 's-vermelho', manual: 's-amarelo' } as const

export default function Agenda() {
  const [rede, setRede] = useState<Rede | 'todas'>('todas')
  const posts = POSTS.filter((p) => rede === 'todas' || p.rede === rede)

  return (
    <>
      <Topo
        titulo="Agenda e postagem"
        sub="Semana de 30/11 a 06/12. Horários de Fortaleza."
        acoes={<button className="btn prim">+ Agendar clipe</button>}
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
        {SEMANA.map((d, i) => (
          <section key={d} className={'dia' + (i === 0 ? ' hoje' : '')}>
            <h3>{d}</h3>
            {posts.filter((p) => p.dia === i).map((p, k) => (
              <div key={k} className="post" style={{ ['--cor' as string]: REDES[p.rede].cor }}>
                <div className="linha entre"><b>#{p.n} · {p.hora}</b></div>
                <span className="sutil">{REDES[p.rede].nome}</span>
                <span className={'selo ' + ESTADO_COR[p.estado]} style={{ alignSelf: 'flex-start' }}>{p.estado}{p.views ? ` · ${mil(p.views)}` : ''}</span>
              </div>
            ))}
          </section>
        ))}
      </div>

      <div className="grade g3 mt">
        {(Object.keys(REDES) as Rede[]).map((r) => (
          <section key={r} className="cartao">
            <div className="linha entre"><SeloRede rede={r} /><span className="mini">conta @analogvice</span></div>
            <div className="mt sutil">
              {r === 'reels'
                ? 'Postagem manual por enquanto. O painel avisa na hora e deixa a legenda pronta pra copiar.'
                : 'Postagem automática quando a API estiver conectada. Por enquanto: lembrete + legenda pronta.'}
            </div>
            <div className="linha mt">
              <span className="mini">Melhores horários:</span>
              <span className="selo s-cinza">12:00</span><span className="selo s-cinza">19:00</span><span className="selo s-cinza">21:00</span>
            </div>
            <button className="btn peq mt">Conectar conta</button>
          </section>
        ))}
      </div>
    </>
  )
}
