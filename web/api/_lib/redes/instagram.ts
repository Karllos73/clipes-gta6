import { form, pedirJson } from '../segredos.js'
import { espera, type Conector } from './tipos.js'

// Instagram API com login do Instagram (não precisa de página do Facebook).
// Conta precisa ser profissional (Criador ou Empresa). App da Meta com o produto "Instagram".
const id = () => process.env.INSTAGRAM_APP_ID ?? ''
const segredo = () => process.env.INSTAGRAM_APP_SECRET ?? ''
const G = 'https://graph.instagram.com'

export const instagram: Conector = {
  nome: 'Instagram',
  configurado: () => Boolean(id() && segredo()),
  urlAutorizacao: (redirect, state) =>
    'https://www.instagram.com/oauth/authorize?' +
    new URLSearchParams({
      client_id: id(), redirect_uri: redirect, response_type: 'code', state,
      scope: 'instagram_business_basic,instagram_business_content_publish',
    }),
  async trocarCodigo(code, redirect) {
    const curto = await pedirJson<{ access_token: string; user_id: number | string }>(
      'https://api.instagram.com/oauth/access_token',
      form({ client_id: id(), client_secret: segredo(), grant_type: 'authorization_code', redirect_uri: redirect, code }),
    )
    const longo = await pedirJson<{ access_token: string; expires_in: number }>(
      `${G}/access_token?` + new URLSearchParams({ grant_type: 'ig_exchange_token', client_secret: segredo(), access_token: curto.access_token }),
    )
    const eu = await pedirJson<{ user_id?: string; id: string; username?: string }>(
      `${G}/me?fields=user_id,username&access_token=${encodeURIComponent(longo.access_token)}`,
    )
    return { access_token: longo.access_token, expira: Date.now() + longo.expires_in * 1000, usuario: eu.user_id ?? String(curto.user_id), nome: eu.username }
  },
  async renovar(t) {
    // token longo dura 60 dias; renova quando faltar menos de 15
    if (t.expira && t.expira > Date.now() + 15 * 86400_000) return t
    const r = await pedirJson<{ access_token: string; expires_in: number }>(
      `${G}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(t.access_token)}`,
    )
    return { ...t, access_token: r.access_token, expira: Date.now() + r.expires_in * 1000 }
  },
  async publicar(v, t) {
    const tok = encodeURIComponent(t.access_token)
    const c = await pedirJson<{ id: string }>(`${G}/${t.usuario}/media`, form({
      media_type: 'REELS', video_url: v.urlPublica, caption: v.legenda.slice(0, 2200), share_to_feed: 'true', access_token: t.access_token,
    }))
    // o Instagram baixa e processa o vídeo; espera até ficar pronto (até ~4 min)
    for (let i = 0; i < 48; i++) {
      const s = await pedirJson<{ status_code: string; status?: string }>(`${G}/${c.id}?fields=status_code,status&access_token=${tok}`)
      if (s.status_code === 'FINISHED') break
      if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') throw new Error('Instagram não processou o vídeo: ' + (s.status ?? s.status_code))
      if (i === 47) throw new Error('Instagram demorou demais para processar o vídeo. Tente de novo.')
      await espera(5000)
    }
    const p = await pedirJson<{ id: string }>(`${G}/${t.usuario}/media_publish`, form({ creation_id: c.id, access_token: t.access_token }))
    const info = await pedirJson<{ permalink?: string }>(`${G}/${p.id}?fields=permalink&access_token=${tok}`).catch(() => ({ permalink: undefined }))
    return { id: p.id, link: info.permalink }
  },
}
