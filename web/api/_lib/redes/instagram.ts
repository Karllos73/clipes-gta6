import { form, pedirJson } from '../segredos.js'
import { espera, type Conector } from './tipos.js'

// Dois jeitos de conectar, conforme o app da Meta:
// - login unificado (apps novos): diálogo do Facebook com config_id -> graph.facebook.com.
//   Variáveis: META_APP_ID, META_APP_SECRET, META_CONFIG_ID.
// - login do Instagram (apps antigos): instagram.com/oauth -> graph.instagram.com.
//   Variáveis: INSTAGRAM_APP_ID, INSTAGRAM_APP_SECRET.
// Conta precisa ser profissional (Criador ou Empresa).
const config = () => process.env.META_CONFIG_ID ?? ''
const unificado = () => Boolean(config())
const id = () => (unificado() ? process.env.META_APP_ID : process.env.INSTAGRAM_APP_ID) ?? ''
const segredo = () => (unificado() ? process.env.META_APP_SECRET : process.env.INSTAGRAM_APP_SECRET) ?? ''
const GI = 'https://graph.instagram.com'
const GF = 'https://graph.facebook.com/v21.0'

// Login unificado: troca o código, alonga o token e descobre a conta do Instagram liberada.
async function trocarUnificado(code: string, redirect: string) {
  const q = (o: Record<string, string>) => new URLSearchParams(o).toString()
  const r = await pedirJson<{ access_token: string; expires_in?: number }>(
    `${GF}/oauth/access_token?` + q({ client_id: id(), client_secret: segredo(), redirect_uri: redirect, code }),
  )
  let token = r.access_token
  let expira = r.expires_in ? Date.now() + r.expires_in * 1000 : undefined
  try {
    const longo = await pedirJson<{ access_token: string; expires_in?: number }>(
      `${GF}/oauth/access_token?` + q({ grant_type: 'fb_exchange_token', client_id: id(), client_secret: segredo(), fb_exchange_token: token }),
    )
    token = longo.access_token
    expira = longo.expires_in ? Date.now() + longo.expires_in * 1000 : undefined
  } catch {
    /* token de usuário do sistema já não expira */
  }
  // quais contas do Instagram o token pode usar
  const dbg = await pedirJson<{ data: { expires_at?: number; granular_scopes?: { scope: string; target_ids?: string[] }[] } }>(
    `${GF}/debug_token?` + q({ input_token: token, access_token: `${id()}|${segredo()}` }),
  )
  if (dbg.data.expires_at === 0) expira = undefined
  else if (dbg.data.expires_at) expira = dbg.data.expires_at * 1000
  const alvos = new Set<string>()
  for (const g of dbg.data.granular_scopes ?? []) if (g.scope.startsWith('instagram_')) g.target_ids?.forEach((t) => alvos.add(t))
  // ID fixo (Configurações do portfólio > Contas do Instagram), se a Meta não disser qual é
  let ig = [...alvos][0] || process.env.META_IG_ID || ''
  if (!ig) {
    const pags = await pedirJson<{ data: { instagram_business_account?: { id: string } }[] }>(
      `${GF}/me/accounts?fields=instagram_business_account&access_token=${encodeURIComponent(token)}`,
    ).catch(() => ({ data: [] }))
    ig = pags.data.find((p) => p.instagram_business_account)?.instagram_business_account?.id ?? ''
  }
  // usuário do sistema: procura nas contas do Instagram dos portfólios liberados
  if (!ig) {
    const negocios = new Set<string>()
    for (const g of dbg.data.granular_scopes ?? []) if (g.scope === 'business_management') g.target_ids?.forEach((t) => negocios.add(t))
    const meus = await pedirJson<{ data: { id: string }[] }>(`${GF}/me/businesses?access_token=${encodeURIComponent(token)}`).catch(() => ({ data: [] }))
    meus.data.forEach((b) => negocios.add(b.id))
    for (const b of negocios) {
      for (const borda of ['owned_instagram_accounts', 'instagram_accounts', 'client_instagram_accounts']) {
        const r = await pedirJson<{ data: { id: string }[] }>(`${GF}/${b}/${borda}?access_token=${encodeURIComponent(token)}`).catch(() => ({ data: [] }))
        if (r.data[0]) { ig = r.data[0].id; break }
      }
      if (ig) break
    }
  }
  if (!ig) {
    const escopos = (dbg.data.granular_scopes ?? []).map((g) => `${g.scope}${g.target_ids?.length ? `(${g.target_ids.length})` : ''}`).join(', ') || 'nenhum'
    throw new Error(`Não achei a conta do Instagram. A Meta liberou: ${escopos}. No login, selecione a conta do AnalogVice nos ativos.`)
  }
  const eu = await pedirJson<{ username?: string }>(`${GF}/${ig}?fields=username&access_token=${encodeURIComponent(token)}`).catch(() => ({ username: undefined }))
  return { access_token: token, expira, usuario: ig, nome: eu.username, host: GF }
}

export const instagram: Conector = {
  nome: 'Instagram',
  configurado: () => Boolean(id() && segredo()),
  urlAutorizacao: (redirect, state) =>
    unificado()
      ? 'https://www.facebook.com/v21.0/dialog/oauth?' +
        new URLSearchParams({ client_id: id(), config_id: config(), redirect_uri: redirect, response_type: 'code', state, override_default_response_type: 'true' })
      : 'https://www.instagram.com/oauth/authorize?' +
    new URLSearchParams({
      client_id: id(), redirect_uri: redirect, response_type: 'code', state,
      scope: 'instagram_business_basic,instagram_business_content_publish',
    }),
  async trocarCodigo(code, redirect) {
    if (unificado()) return trocarUnificado(code, redirect)
    const curto = await pedirJson<{ access_token: string; user_id: number | string }>(
      'https://api.instagram.com/oauth/access_token',
      form({ client_id: id(), client_secret: segredo(), grant_type: 'authorization_code', redirect_uri: redirect, code }),
    )
    const longo = await pedirJson<{ access_token: string; expires_in: number }>(
      `${GI}/access_token?` + new URLSearchParams({ grant_type: 'ig_exchange_token', client_secret: segredo(), access_token: curto.access_token }),
    )
    const eu = await pedirJson<{ user_id?: string; id: string; username?: string }>(
      `${GI}/me?fields=user_id,username&access_token=${encodeURIComponent(longo.access_token)}`,
    )
    return { access_token: longo.access_token, expira: Date.now() + longo.expires_in * 1000, usuario: eu.user_id ?? String(curto.user_id), nome: eu.username, host: GI }
  },
  async renovar(t) {
    if (t.host === GF) {
      if (t.expira && t.expira < Date.now()) throw new Error('O acesso ao Instagram venceu. Conecte a conta de novo em Ajustes.')
      return t
    }
    // token longo dura 60 dias; renova quando faltar menos de 15
    if (t.expira && t.expira > Date.now() + 15 * 86400_000) return t
    const r = await pedirJson<{ access_token: string; expires_in: number }>(
      `${GI}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(t.access_token)}`,
    )
    return { ...t, access_token: r.access_token, expira: Date.now() + r.expires_in * 1000 }
  },
  async publicar(v, t) {
    try {
      return await publicarReel(v, t)
    } catch (e) {
      // código 200 "API access blocked": a Meta bloqueou o app ou a conta. Não é bug do painel.
      if (/API access blocked/i.test(String(e)))
        throw new Error('A Meta bloqueou o acesso do app à API (não é erro do vídeo). Abra developers.facebook.com > app AnalogVice Clips Gta e veja o aviso de restrição no topo; depois conecte o Instagram de novo em Ajustes e clique em Postar agora.')
      throw e
    }
  },
}

async function publicarReel(v: Parameters<Conector['publicar']>[0], t: Parameters<Conector['publicar']>[1]) {
    const G = t.host ?? GI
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
}
