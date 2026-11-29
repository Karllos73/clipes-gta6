import type { Rede } from '../shared/tipos.js'
import { autorizado, json } from './_lib/auth.js'
import { mudar } from './_lib/armazem.js'
import { CONECTORES } from './_lib/redes/index.js'
import { criadorTiktok } from './_lib/redes/tiktok.js'
import { apagarTokens, lerTokens, salvarTokens } from './_lib/segredos.js'

// GET: quais redes têm as chaves do app configuradas. POST {rede}: desconecta a conta.
export async function GET(req: Request) {
  if (!autorizado(req)) return json({ erro: 'Faça login.' }, 401)
  // ?criador=tiktok: dados da conta e opções que o TikTok permite (para a tela de postar)
  if (new URL(req.url).searchParams.get('criador') === 'tiktok') {
    try {
      let t = await lerTokens('tiktok')
      if (!t) return json({ erro: 'Conta do TikTok não conectada.' }, 400)
      const novo = await CONECTORES.tiktok.renovar(t)
      if (novo !== t) await salvarTokens('tiktok', (t = novo))
      return json(await criadorTiktok(t.access_token))
    } catch (err) {
      return json({ erro: err instanceof Error ? err.message : String(err) }, 502)
    }
  }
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
