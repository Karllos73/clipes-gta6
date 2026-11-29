import type { Acao } from '../shared/tipos.js'
import { autorizado, json } from './_lib/auth.js'
import { ler, mudar } from './_lib/armazem.js'
import { aplicar, ErroAcao } from './_lib/estado.js'

export async function GET(req: Request) {
  if (!autorizado(req)) return json({ erro: 'Faça login.' }, 401)
  return json(await ler())
}

export async function POST(req: Request) {
  if (!autorizado(req)) return json({ erro: 'Faça login.' }, 401)
  const acao = (await req.json().catch(() => null)) as Acao | null
  if (!acao || typeof acao.tipo !== 'string') return json({ erro: 'Pedido inválido.' }, 400)
  try {
    return json(await mudar((e) => aplicar(e, acao)))
  } catch (err) {
    if (err instanceof ErroAcao) return json({ erro: err.message }, 400)
    console.error(err)
    return json({ erro: 'Erro ao salvar. Tente de novo.' }, 500)
  }
}
