import { useEffect, useState } from 'react'
import type { AjustesTiktok, Comercial, Post } from '../../shared/tipos'
import { criadorTiktok, linkVideo, type CriadorTiktok } from '../api'
import { useEstado } from '../estado'

// Tela exigida pelo TikTok antes de uma postagem direta: conta, privacidade (sem padrão),
// interações, divulgação de conteúdo comercial e aviso de consentimento.
const NOMES: Record<string, string> = {
  PUBLIC_TO_EVERYONE: 'Todos',
  MUTUAL_FOLLOW_FRIENDS: 'Amigos',
  FOLLOWER_OF_CREATOR: 'Seguidores',
  SELF_ONLY: 'Somente eu',
}

export default function TiktokPostar({ p, duracao }: { p: Post; duracao?: number }) {
  const { acao, ocupado } = useEstado()
  const [criador, setCriador] = useState<CriadorTiktok | null>(null)
  const [erro, setErro] = useState('')
  const [video, setVideo] = useState<string | null>(null)
  const ini = p.tiktok
  const [privacidade, setPrivacidade] = useState(ini?.privacidade ?? '')
  const [comentarios, setComentarios] = useState(ini?.comentarios ?? false)
  const [dueto, setDueto] = useState(ini?.dueto ?? false)
  const [stitch, setStitch] = useState(ini?.stitch ?? false)
  const [divulgar, setDivulgar] = useState(Boolean(ini && ini.comercial !== 'nenhum'))
  const [propria, setPropria] = useState(ini?.comercial === 'propria')
  const [parceria, setParceria] = useState(ini?.comercial === 'parceria')

  useEffect(() => {
    criadorTiktok().then(setCriador).catch((e) => setErro(String(e.message ?? e)))
    linkVideo(p.n).then((r) => setVideo(r.url)).catch(() => {})
  }, [p.n])

  const comercial: Comercial = !divulgar ? 'nenhum' : parceria ? 'parceria' : propria ? 'propria' : 'nenhum'
  const faltaTipo = divulgar && !propria && !parceria
  const parceriaPrivada = parceria && privacidade === 'SELF_ONLY'
  const longo = Boolean(duracao && criador?.max_video_post_duration_sec && duracao > criador.max_video_post_duration_sec)
  const ok = Boolean(privacidade) && !faltaTipo && !parceriaPrivada && !longo
  const salvo = ini && ini.privacidade === privacidade && ini.comentarios === comentarios && ini.dueto === dueto && ini.stitch === stitch && ini.comercial === comercial

  if (p.estado === 'postado') return null
  return (
    <div className="cartao mt" aria-label="Opções de postagem no TikTok">
      <h3>Postar no TikTok</h3>
      {erro && <div className="alerta">⚠ {erro}</div>}
      {criador && (
        <div className="linha">
          {criador.creator_avatar_url && <img src={criador.creator_avatar_url} alt="" width={36} height={36} style={{ borderRadius: '50%' }} />}
          <span>Postando como <b>{criador.creator_nickname}</b> <span className="mini">@{criador.creator_username}</span></span>
        </div>
      )}
      {video && <video src={video} controls playsInline style={{ width: 180, maxWidth: '100%', borderRadius: 8, marginTop: 8 }} />}
      {longo && <div className="alerta">⚠ O vídeo tem {Math.round(duracao!)}s e essa conta só pode postar até {criador!.max_video_post_duration_sec}s.</div>}

      <div className="linha mt">
        <label className="mini" htmlFor={'priv' + p.id}>Quem pode ver este vídeo</label>
        <select id={'priv' + p.id} className="campo" value={privacidade} onChange={(e) => setPrivacidade(e.target.value)}>
          <option value="" disabled>Escolha…</option>
          {(criador?.privacy_level_options ?? []).map((o) => (
            <option key={o} value={o} disabled={(o === 'SELF_ONLY' && parceria) || (criador?.sandbox && o !== 'SELF_ONLY')}>
              {NOMES[o] ?? o}{o === 'SELF_ONLY' && parceria ? ' (não vale para conteúdo de marca)' : criador?.sandbox && o !== 'SELF_ONLY' ? ' (só depois que o TikTok aprovar o app)' : ''}
            </option>
          ))}
          <option value="RASCUNHO">Mandar pro rascunho do app (você publica como público por lá)</option>
        </select>
      </div>
      {criador?.sandbox && privacidade && privacidade !== 'RASCUNHO' && privacidade !== 'SELF_ONLY' && (
        <div className="alerta mt">⚠ O TikTok ainda não aprovou o app: esse post vai pro rascunho do app em vez de sair público.</div>
      )}
      {privacidade === 'RASCUNHO' && (
        <div className="mini mt">O vídeo chega numa notificação no app do TikTok. Abra, confira a legenda e publique como público.</div>
      )}

      <div className="linha mt">
        <span className="mini">Permitir que outras pessoas:</span>
        <label><input type="checkbox" checked={comentarios && !criador?.comment_disabled} disabled={criador?.comment_disabled} onChange={(e) => setComentarios(e.target.checked)} /> Comentem</label>
        <label><input type="checkbox" checked={dueto && !criador?.duet_disabled} disabled={criador?.duet_disabled} onChange={(e) => setDueto(e.target.checked)} /> Façam dueto</label>
        <label><input type="checkbox" checked={stitch && !criador?.stitch_disabled} disabled={criador?.stitch_disabled} onChange={(e) => setStitch(e.target.checked)} /> Façam stitch</label>
      </div>

      <div className="mt">
        <label><input type="checkbox" checked={divulgar} onChange={(e) => { setDivulgar(e.target.checked); if (!e.target.checked) { setPropria(false); setParceria(false) } }} /> <b>Divulgar conteúdo comercial</b></label>
        <div className="mini">Ative se este vídeo promove você, uma marca, um produto ou um serviço.</div>
        {divulgar && (
          <div className="linha mt">
            <label><input type="checkbox" checked={propria} onChange={(e) => setPropria(e.target.checked)} /> Sua marca</label>
            <label><input type="checkbox" checked={parceria} onChange={(e) => setParceria(e.target.checked)} /> Conteúdo de marca (parceria paga)</label>
          </div>
        )}
        {divulgar && propria && !parceria && <div className="mini">O vídeo vai aparecer como "Conteúdo promocional".</div>}
        {divulgar && parceria && <div className="mini">O vídeo vai aparecer como "Parceria paga".</div>}
        {faltaTipo && <div className="alerta">Escolha se é a sua marca ou conteúdo de marca.</div>}
        {parceriaPrivada && <div className="alerta">Conteúdo de marca não pode ser "Somente eu".</div>}
      </div>

      <div className="mini mt">
        Ao postar, você concorda com a{' '}
        {parceria && (<><a href="https://www.tiktok.com/legal/page/global/bc-policy/en" target="_blank" rel="noreferrer">Política de Conteúdo de Marca</a> e a{' '}</>)}
        <a href="https://www.tiktok.com/legal/page/global/music-usage-confirmation/en" target="_blank" rel="noreferrer">Confirmação de Uso de Música</a> do TikTok.
        {' '}Depois de enviado, o TikTok pode levar alguns minutos para processar o vídeo.
      </div>

      <div className="linha mt">
        <button
          className="btn ok"
          disabled={ocupado || !ok || Boolean(salvo)}
          onClick={() => acao({ tipo: 'post.tiktok', id: p.id, tiktok: { privacidade, comentarios, dueto, stitch, comercial } satisfies AjustesTiktok })}
        >
          {salvo ? 'Opções salvas ✓' : 'Salvar opções do TikTok'}
        </button>
      </div>
    </div>
  )
}
