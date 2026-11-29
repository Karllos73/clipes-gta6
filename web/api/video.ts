import { autorizado, json } from './_lib/auth.js'
import { caminhoVideo, urlAssinada } from './_lib/pc.js'

// Devolve um link temporário (1h) para assistir o vídeo de um clipe na Revisão.
export async function GET(req: Request) {
  if (!autorizado(req)) return json({ erro: 'Faça login.' }, 401)
  const n = Number(new URL(req.url).searchParams.get('n'))
  if (!Number.isInteger(n) || n <= 0) return json({ erro: 'Número inválido.' }, 400)
  const url = await urlAssinada('get', caminhoVideo(n))
  if (!url) return json({ erro: 'Vídeos só ficam disponíveis no site publicado.' }, 404)
  return json({ url })
}
