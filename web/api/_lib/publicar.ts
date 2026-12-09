import type { Estado, Post } from '../../shared/tipos.js'
import { mudar } from './armazem.js'
import { caminhoVideo, urlAssinada } from './pc.js'
import { CONECTORES } from './redes/index.js'
import { lerTokens, salvarTokens } from './segredos.js'
import { s3Ler, usaS3 } from './s3.js'

async function bytesDoVideo(n: number): Promise<Uint8Array> {
  if (usaS3()) {
    const o = await s3Ler(caminhoVideo(n))
    if (!o) throw new Error(`O vídeo do clipe #${n} não está no site (o PC ainda não subiu).`)
    return new Uint8Array(await o.resp.arrayBuffer())
  }
  const { get } = await import('@vercel/blob')
  const r = await get(caminhoVideo(n), { access: 'private', useCache: false })
  if (!r) throw new Error(`O vídeo do clipe #${n} não está no site (o PC ainda não subiu).`)
  return new Uint8Array(await new Response(r.stream).arrayBuffer())
}

// Marca como "postando" (para dois disparos não postarem duas vezes) e publica.
export async function publicarPost(id: string): Promise<Post> {
  let alvo: Post | undefined
  const agora = new Date().toISOString()
  await mudar((e) => {
    const s = structuredClone(e)
    const p = s.posts.find((x) => x.id === id)
    if (!p) throw new Error('Post não encontrado.')
    const travado = p.estado === 'postando' && p.tentouEm && Date.now() - Date.parse(p.tentouEm) < 10 * 60_000
    if (p.estado === 'postado' || travado) throw new Error('Esse post já foi ou está sendo publicado.')
    p.estado = 'postando'
    p.tentouEm = agora
    alvo = { ...p }
    return s
  })
  const p = alvo!
  const c = CONECTORES[p.rede]
  let resultado: Partial<Post>
  try {
    let t = await lerTokens(p.rede)
    if (!t) throw new Error(`Conta do ${c.nome} não conectada.`)
    const novo = await c.renovar(t)
    if (novo !== t) await salvarTokens(p.rede, (t = novo))
    const bytes = await bytesDoVideo(p.n)
    const urlPublica = (await urlAssinada('get', caminhoVideo(p.n))) ?? ''
    const r = await c.publicar({ bytes, urlPublica, legenda: p.legenda, titulo: p.titulo, tiktok: p.tiktok }, t)
    resultado = { estado: 'postado', link: r.link, aviso: r.aviso, erro: undefined }
  } catch (err) {
    console.error(err)
    resultado = { estado: 'falhou', erro: (err instanceof Error ? err.message : String(err)).slice(0, 400) }
  }
  let final: Post = p
  await mudar((e: Estado) => {
    const s = structuredClone(e)
    const q = s.posts.find((x) => x.id === id)
    if (q) {
      Object.assign(q, resultado)
      final = q
    }
    s.atualizadoEm = new Date().toISOString()
    return s
  })
  return final
}
