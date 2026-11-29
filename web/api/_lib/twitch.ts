import type { Estado, Fonte } from '../../shared/tipos.js'

// Busca clipes novos de GTA VI dos streamers da Twitch cadastrados.
// Precisa de TWITCH_CLIENT_ID e TWITCH_CLIENT_SECRET (app grátis em dev.twitch.tv).

const HELIX = 'https://api.twitch.tv/helix'
const LANCAMENTO = Date.parse('2026-11-19T00:00:00-03:00') // nada antes disso (early access)

export class SemChaves extends Error {}

type ClipTwitch = {
  id: string
  url: string
  broadcaster_name: string
  title: string
  view_count: number
  created_at: string
  duration: number
  game_id: string
}

async function tokenApp(id: string, segredo: string): Promise<string> {
  const r = await fetch('https://id.twitch.tv/oauth2/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: id, client_secret: segredo, grant_type: 'client_credentials' }),
  })
  if (!r.ok) throw new Error(`Twitch recusou as chaves (${r.status}). Confira TWITCH_CLIENT_ID e TWITCH_CLIENT_SECRET.`)
  return ((await r.json()) as { access_token: string }).access_token
}

export async function buscarClipes(estado: Estado, horas = 48): Promise<{ novos: Fonte[]; erros: string[] }> {
  const id = process.env.TWITCH_CLIENT_ID
  const segredo = process.env.TWITCH_CLIENT_SECRET
  if (!id || !segredo) throw new SemChaves('Falta configurar a Twitch (TWITCH_CLIENT_ID e TWITCH_CLIENT_SECRET na Vercel).')

  const token = await tokenApp(id, segredo)
  const h = { 'client-id': id, authorization: `Bearer ${token}` }
  const pedir = async <T>(caminho: string): Promise<T[]> => {
    const r = await fetch(HELIX + caminho, { headers: h })
    if (!r.ok) throw new Error(`Twitch ${r.status} em ${caminho.split('?')[0]}`)
    return ((await r.json()) as { data: T[] }).data
  }

  const [jogo] = await pedir<{ id: string }>('/games?name=' + encodeURIComponent('Grand Theft Auto VI'))
  const twitch = estado.streamers.filter((s) => s.plataforma === 'twitch')
  if (!twitch.length) return { novos: [], erros: [] }
  const usuarios = await pedir<{ id: string; login: string; display_name: string }>(
    '/users?' + twitch.map((s) => 'login=' + encodeURIComponent(s.login)).join('&'),
  )

  const desde = new Date(Math.max(Date.now() - horas * 3600_000, LANCAMENTO)).toISOString()
  const conhecidos = new Set(estado.fontes.map((f) => f.url))
  const novos: Fonte[] = []
  const erros: string[] = []

  await Promise.all(
    usuarios.map(async (u) => {
      try {
        const clipes = await pedir<ClipTwitch>(`/clips?broadcaster_id=${u.id}&started_at=${desde}&first=50`)
        const nome = twitch.find((s) => s.login === u.login.toLowerCase())?.nome ?? u.display_name
        for (const c of clipes) {
          if (jogo && c.game_id !== jogo.id) continue
          if (conhecidos.has(c.url) || Date.parse(c.created_at) < LANCAMENTO) continue
          novos.push({
            id: 'tw-' + c.id,
            url: c.url,
            origem: 'twitch',
            streamer: nome,
            titulo: c.title,
            duracao: c.duration,
            views: c.view_count,
            criadoEm: c.created_at,
            alertas: alertasDoTitulo(c.title),
            estado: 'novo',
          })
        }
      } catch (e) {
        erros.push(`${u.display_name}: ${e instanceof Error ? e.message : e}`)
      }
    }),
  )
  novos.sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
  return { novos, erros }
}

// Palavras no título que pedem conferência antes de usar.
function alertasDoTitulo(t: string): string[] {
  const s = t.toLowerCase()
  const a: string[] = []
  if (/final|ending|zerou|spoiler|cutscene|cinem[aá]tica/.test(s)) a.push('Possível spoiler/cutscene')
  if (/pelad|nud|naked|strip|\+18/.test(s)) a.push('Possível nudez')
  return a
}

// Junta os clipes novos ao estado (os mais vistos primeiro, no máximo 200 fontes guardadas).
export function juntar(e: Estado, novos: Fonte[]): Estado {
  const s = structuredClone(e)
  const urls = new Set(s.fontes.map((f) => f.url))
  s.fontes = [...novos.filter((n) => !urls.has(n.url)), ...s.fontes]
  const ativos = s.fontes.filter((f) => f.estado !== 'descartado')
  const descartados = s.fontes.filter((f) => f.estado === 'descartado')
  s.fontes = [...ativos, ...descartados].slice(0, 200)
  s.busca = { ultima: new Date().toISOString(), encontrados: novos.length }
  s.atualizadoEm = new Date().toISOString()
  return s
}
