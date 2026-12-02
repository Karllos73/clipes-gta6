import { autorizado, json } from './_lib/auth.js'
import { ler, mudar } from './_lib/armazem.js'
import { publicarPost } from './_lib/publicar.js'
import { dispararNuvem, nuvemTemTrabalho } from './_lib/nuvem.js'

// GET: disparo a cada ~10 min (GitHub Actions) e pelo cron da Vercel. Publica o que já passou da hora.
// Não precisa de senha: só publica o que você mesmo agendou, e no máximo 3 por vez.
// Também dispara o download na nuvem se tiver clipe parado em "Baixando".
export async function GET() {
  const e = await ler()
  const nuvem = nuvemTemTrabalho(e) ? await dispararNuvem() : 'nada na fila'
  const agora = Date.now()
  // post "postando" há mais de 15 min = a função caiu no meio; conta como falha
  if (e.posts.some((p) => p.estado === 'postando' && p.tentouEm && agora - Date.parse(p.tentouEm) > 15 * 60_000)) {
    await mudar((s) => ({
      ...s,
      posts: s.posts.map((p) =>
        p.estado === 'postando' && p.tentouEm && agora - Date.parse(p.tentouEm) > 15 * 60_000 ? { ...p, estado: 'falhou' as const, erro: 'A publicação travou. Tente de novo.' } : p,
      ),
    }))
  }
  const vencidos = e.posts
    .filter((p) => p.estado === 'agendado' && Date.parse(p.quando) <= agora && e.contas?.[p.rede] && (p.rede !== 'tiktok' || p.tiktok?.privacidade))
    .sort((a, b) => a.quando.localeCompare(b.quando))
    .slice(0, 3)
  const feitos = []
  for (const p of vencidos) {
    try {
      const r = await publicarPost(p.id)
      feitos.push({ id: p.id, rede: p.rede, n: p.n, estado: r.estado, erro: r.erro })
    } catch (err) {
      feitos.push({ id: p.id, erro: err instanceof Error ? err.message : String(err) })
    }
  }
  return json({ publicados: feitos, pendentes: e.posts.filter((p) => p.estado === 'agendado').length - vencidos.length, nuvem })
}

// POST {id}: botão "Postar agora".
export async function POST(req: Request) {
  if (!autorizado(req)) return json({ erro: 'Faça login.' }, 401)
  const { id } = (await req.json().catch(() => ({}))) as { id?: string }
  if (!id) return json({ erro: 'Faltou o post.' }, 400)
  try {
    const post = await publicarPost(id)
    return json({ post, estado: await ler() })
  } catch (err) {
    return json({ erro: err instanceof Error ? err.message : String(err) }, 400)
  }
}
