import type { Rede } from '../shared/tipos.js'
import { autorizado, json } from './_lib/auth.js'
import { mudar } from './_lib/armazem.js'
import { CONECTORES } from './_lib/redes/index.js'
import { apagarTokens } from './_lib/segredos.js'

// GET: quais redes têm as chaves do app configuradas. POST {rede}: desconecta a conta.
export async function GET(req: Request) {
  if (!autorizado(req)) return json({ erro: 'Faça login.' }, 401)
  const r = Object.fromEntries(Object.entries(CONECTORES).map(([k, c]) => [k, c.configurado()]))
  return json({ configurado: r })
}

export async function POST(req: Request) {
  if (!autorizado(req)) return json({ erro: 'Faça login.' }, 401)
  const { rede } = (await req.json().catch(() => ({}))) as { rede?: Rede }
  if (!rede || !(rede in CONECTORES)) return json({ erro: 'Rede inválida.' }, 400)
  await apagarTokens(rede)
  const estado = await mudar((e) => {
    const contas = { ...e.contas }
    delete contas[rede]
    // posts agendados dessa rede voltam a ser manuais
    const posts = e.posts.map((p) => (p.rede === rede && p.estado === 'agendado' ? { ...p, estado: 'manual' as const } : p))
    return { ...e, contas, posts, atualizadoEm: new Date().toISOString() }
  })
  return json(estado)
}
