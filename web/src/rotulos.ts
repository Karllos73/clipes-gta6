import type { Estilo, Rede } from '../shared/tipos'

export const REDES: Record<Rede, { nome: string; cor: string }> = {
  tiktok: { nome: 'TikTok', cor: 'var(--ciano)' },
  shorts: { nome: 'YouTube Shorts', cor: 'var(--vermelho)' },
  reels: { nome: 'Instagram Reels', cor: 'var(--rosa)' },
}

export const ESTILOS: Record<Estilo, string> = {
  split: 'Palavra na emenda',
  neon: 'Karaokê neon',
  story: 'Recap com título',
  goofy: 'Goofy',
  drop: 'Drop',
}

export const FUSO = 'America/Fortaleza'

export const dataHora = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { timeZone: FUSO, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

export const hora = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR', { timeZone: FUSO, hour: '2-digit', minute: '2-digit' })

// "2026-11-30" no fuso de Fortaleza
export const diaLocal = (d: Date) => d.toLocaleDateString('sv-SE', { timeZone: FUSO })

export const tempo = (s?: number) => (s === undefined ? '—' : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`)
