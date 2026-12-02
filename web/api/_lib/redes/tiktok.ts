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

// Chave de sandbox começa com "sb": o app ainda não foi aprovado e só "Somente eu" sai direto.
export const tiktokSandbox = () => chave().startsWith('sb')

export const criadorTiktok = async (token: string): Promise<CriadorTiktok & { sandbox: boolean }> => ({
  ...(await tk<CriadorTiktok>(`${API}/post/publish/creator_info/query/`, token, {})),
  sandbox: tiktokSandbox(),
})

type TokenTk = { access_token: string; refresh_token: string; expires_in: number; open_id: string }

async function subirPedacos(url: string, bytes: Uint8Array, pedaco: number, total: number) {
  const tamanho = bytes.byteLength
  for (let i = 0; i < total; i++) {
    const ini = i * pedaco
    const fim = i === total - 1 ? tamanho : ini + pedaco // o último pedaço leva o resto
    const r = await fetch(url, {
      method: 'PUT',
      headers: { 'content-type': 'video/mp4', 'content-range': `bytes ${ini}-${fim - 1}/${tamanho}`, 'content-length': String(fim - ini) },
      body: bytes.slice(ini, fim) as BodyInit,
    })
    if (!r.ok && r.status !== 206) throw new Error(`TikTok upload ${r.status}: ${(await r.text()).slice(0, 200)}`)
  }
}

function pedacos(tamanho: number) {
  const MB = 1024 * 1024
  const pedaco = tamanho <= 64 * MB ? tamanho : 10 * MB // até 64 MB vai num pedaço só
  return { pedaco, total: Math.floor(tamanho / pedaco) }
}

// Rascunho: o vídeo vai para a caixa de entrada do app e você publica de lá (funciona antes da auditoria).
async function enviarRascunho(bytes: Uint8Array, token: string) {
  const { pedaco, total } = pedacos(bytes.byteLength)
  let ini: { publish_id: string; upload_url: string }
  try {
    ini = await tk(`${API}/post/publish/inbox/video/init/`, token, {
      source_info: { source: 'FILE_UPLOAD', video_size: bytes.byteLength, chunk_size: pedaco, total_chunk_count: total },
    })
  } catch (e) {
    if (/scope/i.test(String(e))) throw new Error('Falta liberar o rascunho: ative "Upload" no app do TikTok for Developers e conecte a conta de novo em Ajustes.')
    throw e
  }
  await subirPedacos(ini.upload_url, bytes, pedaco, total)
  return { id: ini.publish_id, aviso: 'Enviado pro rascunho. Abra a notificação no app do TikTok e publique como público.' }
}

export const tiktok: Conector = {
  nome: 'TikTok',
  configurado: () => Boolean(chave() && segredo()),
  urlAutorizacao: (redirect, state) =>
    'https://www.tiktok.com/v2/auth/authorize/?' +
    new URLSearchParams({
      client_key: chave(), redirect_uri: redirect, response_type: 'code', state,
      // video.upload (rascunho no app) só depois de ativar "Upload" no app do TikTok for Developers
      scope: 'user.info.basic,video.publish' + (process.env.TIKTOK_RASCUNHO ? ',video.upload' : ''),
    }),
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
    if (aj.privacidade === 'RASCUNHO') return enviarRascunho(v.bytes, t.access_token)
    const info = await criadorTiktok(t.access_token)
    if (!info.privacy_level_options.includes(aj.privacidade)) throw new Error(`O TikTok não aceita a privacidade ${aj.privacidade} agora. Escolha outra.`)
    const privacidade = aj.privacidade
    const publico = privacidade === 'PUBLIC_TO_EVERYONE'
    const tamanho = v.bytes.byteLength
    const { pedaco, total } = pedacos(tamanho)
    let ini: { publish_id: string; upload_url: string }
    try {
      ini = await tk<{ publish_id: string; upload_url: string }>(`${API}/post/publish/video/init/`, t.access_token, {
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
    } catch (e) {
      if (!/unaudited/i.test(String(e))) throw e
      // App ainda não auditado: só "Somente eu" sai direto. Em vez de falhar, manda pro rascunho do app.
      if (process.env.TIKTOK_RASCUNHO) {
        try {
          const r = await enviarRascunho(v.bytes, t.access_token)
          return { ...r, aviso: 'O TikTok ainda não aprovou o app, então mandei pro rascunho. ' + r.aviso }
        } catch (e2) {
          throw new Error('O TikTok ainda não aprovou o app e o envio pro rascunho também falhou: ' + (e2 instanceof Error ? e2.message : String(e2)))
        }
      }
      throw new Error('O TikTok ainda não aprovou o app, então não dá pra postar público direto. Escolha "Mandar pro rascunho do app" e publique pelo celular, ou poste como "Somente eu".')
    }
    await subirPedacos(ini.upload_url, v.bytes, pedaco, total)
    return {
      id: ini.publish_id,
      aviso: publico ? 'Enviado. O TikTok pode levar alguns minutos para processar o vídeo.' : 'Enviado com privacidade restrita, como você escolheu.',
    }
  },
}
