import type { Rede } from '../../shared/tipos.js'
import { s3Apagar, s3Gravar, s3LerTexto, usaS3 } from './s3.js'

// Tokens das redes sociais. Ficam num JSON privado separado do estado,
// que nunca vai para o navegador.
export type Tokens = {
  access_token: string
  refresh_token?: string
  expira?: number // ms
  usuario?: string // id na rede (Instagram user id / TikTok open_id)
  nome?: string
  host?: string // API usada (Instagram: graph.instagram.com ou graph.facebook.com)
}

const caminho = (r: Rede) => `segredos/${r}.json`

export async function lerTokens(r: Rede): Promise<Tokens | null> {
  if (usaS3()) {
    const o = await s3LerTexto(caminho(r))
    return o ? (JSON.parse(o.texto) as Tokens) : null
  }
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { get } = await import('@vercel/blob')
    const g = await get(caminho(r), { access: 'private', useCache: false })
    return g ? (JSON.parse(await new Response(g.stream).text()) as Tokens) : null
  }
  const fs = await import('node:fs/promises')
  try {
    return JSON.parse(await fs.readFile(`.segredo-${r}.json`, 'utf8')) as Tokens
  } catch {
    return null
  }
}

export async function salvarTokens(r: Rede, t: Tokens) {
  if (usaS3()) return s3Gravar(caminho(r), JSON.stringify(t), 'application/json')
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import('@vercel/blob')
    await put(caminho(r), JSON.stringify(t), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' })
    return
  }
  const fs = await import('node:fs/promises')
  await fs.writeFile(`.segredo-${r}.json`, JSON.stringify(t))
}

export async function apagarTokens(r: Rede) {
  if (usaS3()) return s3Apagar(caminho(r)).catch(() => {})
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { del } = await import('@vercel/blob')
    await del(caminho(r)).catch(() => {})
    return
  }
  const fs = await import('node:fs/promises')
  await fs.rm(`.segredo-${r}.json`, { force: true })
}

// Faz um pedido e devolve o JSON, com a mensagem de erro da rede se falhar.
export async function pedirJson<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, init)
  const texto = await r.text()
  let dados: unknown
  try {
    dados = JSON.parse(texto)
  } catch {
    dados = texto
  }
  if (!r.ok) throw new Error(`${new URL(url).hostname} ${r.status}: ${typeof dados === 'string' ? dados.slice(0, 300) : JSON.stringify(dados).slice(0, 300)}`)
  return dados as T
}

export const form = (o: Record<string, string>) => ({
  method: 'POST',
  headers: { 'content-type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams(o).toString(),
})
