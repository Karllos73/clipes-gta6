import { form, pedirJson, type Tokens } from '../segredos.js'
import type { Conector } from './tipos.js'

// YouTube Data API v3. App no Google Cloud com a "YouTube Data API v3" ativada.
// Enquanto o Google não aprovar o app (auditoria), vídeos enviados pela API ficam privados.
const id = () => process.env.GOOGLE_CLIENT_ID ?? ''
const segredo = () => process.env.GOOGLE_CLIENT_SECRET ?? ''

export const youtube: Conector = {
  nome: 'YouTube',
  configurado: () => Boolean(id() && segredo()),
  urlAutorizacao: (redirect, state) =>
    'https://accounts.google.com/o/oauth2/v2/auth?' +
    new URLSearchParams({
      client_id: id(), redirect_uri: redirect, response_type: 'code', state,
      scope: 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly',
      access_type: 'offline', prompt: 'consent',
    }),
  async trocarCodigo(code, redirect) {
    const r = await pedirJson<{ access_token: string; refresh_token?: string; expires_in: number }>(
      'https://oauth2.googleapis.com/token',
      form({ code, client_id: id(), client_secret: segredo(), redirect_uri: redirect, grant_type: 'authorization_code' }),
    )
    const canal = await pedirJson<{ items?: { id: string; snippet: { title: string } }[] }>(
      'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true',
      { headers: { authorization: `Bearer ${r.access_token}` } },
    )
    return { access_token: r.access_token, refresh_token: r.refresh_token, expira: Date.now() + r.expires_in * 1000, usuario: canal.items?.[0]?.id, nome: canal.items?.[0]?.snippet.title }
  },
  async renovar(t) {
    if (t.expira && t.expira > Date.now() + 120_000) return t
    if (!t.refresh_token) throw new Error('YouTube sem refresh token. Conecte de novo.')
    const r = await pedirJson<{ access_token: string; expires_in: number }>(
      'https://oauth2.googleapis.com/token',
      form({ client_id: id(), client_secret: segredo(), refresh_token: t.refresh_token, grant_type: 'refresh_token' }),
    )
    return { ...t, access_token: r.access_token, expira: Date.now() + r.expires_in * 1000 } satisfies Tokens
  },
  async publicar(v, t) {
    const titulo = v.titulo?.trim()
      ? v.titulo.trim().slice(0, 100)
      : (v.legenda.split(/créditos:/i)[0].replace(/#\S+/g, '').trim() || 'GTA 6').slice(0, 90) + ' #shorts'
    const meta = {
      snippet: { title: titulo, description: v.legenda, categoryId: '20', tags: ['gta6', 'gtavi', 'shorts'] },
      status: { privacyStatus: 'public', selfDeclaredMadeForKids: false },
    }
    const ini = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${t.access_token}`, 'content-type': 'application/json; charset=UTF-8',
        'x-upload-content-type': 'video/mp4', 'x-upload-content-length': String(v.bytes.byteLength),
      },
      body: JSON.stringify(meta),
    })
    const destino = ini.headers.get('location')
    if (!ini.ok || !destino) throw new Error(`YouTube ${ini.status}: ${(await ini.text()).slice(0, 300)}`)
    const up = await pedirJson<{ id: string; status?: { privacyStatus?: string } }>(destino, {
      method: 'PUT', headers: { 'content-type': 'video/mp4' }, body: v.bytes as BodyInit,
    })
    const aviso = up.status?.privacyStatus === 'private' ? 'O YouTube deixou o vídeo privado (app ainda sem aprovação do Google).' : undefined
    return { id: up.id, link: `https://youtube.com/shorts/${up.id}`, aviso }
  },
}
