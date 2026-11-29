import { autorizado, json } from './_lib/auth.js'
import { ler, mudar } from './_lib/armazem.js'
import { buscarClipes, juntar, SemChaves } from './_lib/twitch.js'

async function rodar() {
  try {
    const { novos, erros } = await buscarClipes(await ler())
    const estado = await mudar((e) => {
      const s = juntar(e, novos)
      if (erros.length) s.busca = { ...s.busca!, erro: erros.join('; ') }
      return s
    })
    return json({ encontrados: novos.length, erros, estado })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    await mudar((e) => ({ ...e, busca: { ultima: new Date().toISOString(), encontrados: 0, erro: msg } })).catch(() => {})
    return json({ erro: msg }, err instanceof SemChaves ? 400 : 502)
  }
}

// Botão "Buscar agora" do site.
export async function POST(req: Request) {
  if (!autorizado(req)) return json({ erro: 'Faça login.' }, 401)
  return rodar()
}

// Cron diário da Vercel (vercel.json). A Vercel manda CRON_SECRET no cabeçalho.
export async function GET(req: Request) {
  const segredo = process.env.CRON_SECRET
  if (!segredo || req.headers.get('authorization') !== `Bearer ${segredo}`) return json({ erro: 'Não autorizado.' }, 401)
  return rodar()
}
