import type { AjustesTiktok } from '../../../shared/tipos.js'
import type { Tokens } from '../segredos.js'

export type Video = { bytes: Uint8Array; urlPublica: string; legenda: string; titulo?: string; tiktok?: AjustesTiktok }

export type Conector = {
  nome: string
  configurado: () => boolean // as chaves do app estão na Vercel?
  urlAutorizacao: (redirect: string, state: string) => string
  trocarCodigo: (code: string, redirect: string) => Promise<Tokens>
  renovar: (t: Tokens) => Promise<Tokens> // devolve o mesmo se não precisar
  publicar: (v: Video, t: Tokens) => Promise<{ id: string; link?: string; aviso?: string }>
}

export const espera = (ms: number) => new Promise((r) => setTimeout(r, ms))
