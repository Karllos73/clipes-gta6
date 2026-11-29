import { form, pedirJson } from '../segredos.js'
import type { Conector } from './tipos.js'

// TikTok Content Posting API (postagem direta). Até o TikTok auditar o app,
// os posts só podem sair como "Somente eu" (SELF_ONLY).
const chave = () => process.env.TIKTOK_CLIENT_KEY ?? ''
const segredo = () => process.env.TIKTOK_CLIENT_SECRET ?? ''
const API = 'https://open.tiktokapis.com/v2'

type Resp<T> = { data: T; error: { code: string; message: string } }
async function tk<T>(url: string, token: string, corpo: unknown): Promise<T> {
  const r = await pedirJson<Resp<T>>(url, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json; charset=UTF-8' },
    body: JSON.stringify(corpo),
  })
  if (r.error && r.error.code !== 'ok') throw new Error(`TikTok: ${r.error.code} ${r.error.message}`)
  return r.data
}

export type CriadorTiktok = {
  creator_avatar_url?: string
  creator_username?: string
  creator_nickname?: string
  privacy_level_options: string[]
  comment_disabled?: boolean
  duet_disabled?: boolean
  stitch_disabled?: boolean
  max_video_post_duration_sec?: number
}

export const criadorTiktok = (token: string) => tk<CriadorTiktok>(`${API}/post/publish/creator_info/query/`, token, {})

type TokenTk = { access_token: string; refresh_token: string; expires_in: number; open_id: string }

export const tiktok: Conector = {
  nome: 'TikTok',
  configurado: () => Boolean(chave() && segredo()),
  urlAutorizacao: (redirect, state) =>
    'https://www.tiktok.com/v2/auth/authorize/?' +
    new URLSearchParams({ client_key: chave(), redirect_uri: redirect, response_type: 'code', state, scope: 'user.info.basic,video.publish' }),
  async trocarCodigo(code, redirect) {
    const r = await pedirJson<TokenTk>(`${API}/oauth/token/`, form({
      client_key: chave(), client_secret: segredo(), code, grant_type: 'authorization_code', redirect_uri: redirect,
    }))
    const eu = await fetch(`${API}/user/info/?fields=display_name`, { headers: { authorization: `Bearer ${r.access_token}` } })
      .then((x) => x.json() as Promise<{ data?: { user?: { display_name?: string } } }>).catch(() => null)
    return { access_token: r.access_token, refresh_token: r.refresh_token, expira: Date.now() + r.expires_in * 1000, usuario: r.open_id, nome: eu?.data?.user?.display_name }
  },
  async renovar(t) {
    if (t.expira && t.expira > Date.now() + 300_000) return t
    const r = await pedirJson<TokenTk>(`${API}/oauth/token/`, form({
      client_key: chave(), client_secret: segredo(), grant_type: 'refresh_token', refresh_token: t.refresh_token ?? '',
    }))
    return { ...t, access_token: r.access_token, refresh_token: r.refresh_token, expira: Date.now() + r.expires_in * 1000 }
  },
  async publicar(v, t) {
    const aj = v.tiktok
    if (!aj?.privacidade) throw new Error('Falta escolher a privacidade e as opções do TikTok neste post.')
    const info = await criadorTiktok(t.access_token)
    if (!info.privacy_level_options.includes(aj.privacidade)) throw new Error(`O TikTok não aceita a privacidade ${aj.privacidade} agora. Escolha outra.`)
    const privacidade = aj.privacidade
    const publico = privacidade === 'PUBLIC_TO_EVERYONE'
    const tamanho = v.bytes.byteLength
    // arquivos até 64 MB vão num pedaço só
    const MB = 1024 * 1024
    const pedaco = tamanho <= 64 * MB ? tamanho : 10 * MB
    const total = Math.floor(tamanho / pedaco)
    const ini = await tk<{ publish_id: string; upload_url: string }>(`${API}/post/publish/video/init/`, t.access_token, {
      post_info: {
        title: v.legenda.slice(0, 2200),
        privacy_level: privacidade,
        disable_comment: info.comment_disabled || !aj.comentarios,
        disable_duet: info.duet_disabled || !aj.dueto,
        disable_stitch: info.stitch_disabled || !aj.stitch,
        brand_content_toggle: aj.comercial === 'parceria',
        brand_organic_toggle: aj.comercial === 'propria',
      },
      source_info: { source: 'FILE_UPLOAD', video_size: tamanho, chunk_size: pedaco, total_chunk_count: total },
    })
    for (let i = 0; i < total; i++) {
      const ini2 = i * pedaco
      const fim = i === total - 1 ? tamanho : ini2 + pedaco // o último pedaço leva o resto
      const r = await fetch(ini.upload_url, {
        method: 'PUT',
        headers: { 'content-type': 'video/mp4', 'content-range': `bytes ${ini2}-${fim - 1}/${tamanho}`, 'content-length': String(fim - ini2) },
        body: v.bytes.slice(ini2, fim) as BodyInit,
      })
      if (!r.ok && r.status !== 206) throw new Error(`TikTok upload ${r.status}: ${(await r.text()).slice(0, 200)}`)
    }
    return {
      id: ini.publish_id,
      aviso: publico ? 'Enviado. O TikTok pode levar alguns minutos para processar o vídeo.' : 'Enviado com privacidade restrita, como você escolheu.',
    }
  },
}
