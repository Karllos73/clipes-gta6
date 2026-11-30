import type { Acao, Estado } from '../shared/tipos'

const CHAVE = 'painel-token'

export function token(): string | null {
  try {
    return localStorage.getItem(CHAVE)
  } catch {
    return null
  }
}

export function sair() {
  try {
    localStorage.removeItem(CHAVE)
  } catch {
    /* sem storage */
  }
}

export class NaoLogado extends Error {}

async function chamar<T>(caminho: string, init?: RequestInit): Promise<T> {
  const r = await fetch(caminho, {
    ...init,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token() ?? ''}`, ...init?.headers },
  })
  const dados = await r.json().catch(() => ({}))
  if (r.status === 401) throw new NaoLogado(dados.erro ?? 'Faça login.')
  if (!r.ok) throw new Error(dados.erro ?? `Erro ${r.status}`)
  return dados as T
}

export async function entrar(senha: string) {
  const { token: t } = await chamar<{ token: string }>('/api/login', { method: 'POST', body: JSON.stringify({ senha }) })
  try {
    localStorage.setItem(CHAVE, t)
  } catch {
    /* sem storage: vale só nesta aba */
  }
  return t
}

export const buscarEstado = () => chamar<Estado>('/api/estado')
export const enviarAcao = (a: Acao) => chamar<Estado>('/api/estado', { method: 'POST', body: JSON.stringify(a) })
export const buscarAgora = () =>
  chamar<{ encontrados: number; erros: string[]; estado: Estado }>('/api/buscar', { method: 'POST' })
export const linkVideo = (n: number) => chamar<{ url: string }>(`/api/video?n=${n}`)
export const statusContas = () => chamar<{ configurado: Record<string, boolean> }>('/api/contas')
export const desconectar = (rede: string) => chamar<Estado>('/api/contas', { method: 'POST', body: JSON.stringify({ rede }) })
export const postarAgora = (id: string) => chamar<{ estado: Estado }>('/api/publicar', { method: 'POST', body: JSON.stringify({ id }) })
export const urlConectar = (rede: string) => `/api/conectar?rede=${rede}&t=${encodeURIComponent(token() ?? '')}`
export type CriadorTiktok = {
  creator_avatar_url?: string
  creator_username?: string
  creator_nickname?: string
  privacy_level_options: string[]
  comment_disabled?: boolean
  duet_disabled?: boolean
  stitch_disabled?: boolean
  max_video_post_duration_sec?: number
  sandbox?: boolean // app ainda não aprovado pelo TikTok: só "Somente eu" sai direto
}
export const criadorTiktok = () => chamar<CriadorTiktok>('/api/contas?criador=tiktok')
