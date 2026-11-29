import { createHmac, timingSafeEqual } from 'node:crypto'

// Uma senha só (PAINEL_SENHA). O login devolve um token derivado dela;
// trocar a senha na Vercel derruba todos os tokens antigos.
export function senhaConfigurada(): string {
  const s = process.env.PAINEL_SENHA
  if (s) return s
  if (process.env.VERCEL) throw new Error('PAINEL_SENHA não configurada.')
  return 'local' // só no PC, para desenvolvimento
}

export function tokenDa(senha: string): string {
  return createHmac('sha256', senha).update('painel-analogvice-v1').digest('hex')
}

function igual(a: string, b: string) {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

export function senhaCerta(senha: string) {
  return igual(senha, senhaConfigurada())
}

export function autorizado(req: Request): boolean {
  const h = req.headers.get('authorization') ?? ''
  const token = h.replace(/^Bearer\s+/i, '')
  return token.length > 0 && igual(token, tokenDa(senhaConfigurada()))
}

export const json = (dados: unknown, status = 200) =>
  new Response(JSON.stringify(dados), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } })
