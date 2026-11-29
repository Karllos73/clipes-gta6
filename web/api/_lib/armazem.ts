import type { Estado } from '../../shared/tipos.js'
import { estadoInicial } from './estado.js'

// Guarda o estado inteiro num único JSON.
// Na Vercel: Vercel Blob privado (precisa de BLOB_READ_WRITE_TOKEN).
// No PC/local: arquivo .dados-local.json na pasta web/.
const CAMINHO = 'painel/estado.json'

type Lido = { estado: Estado; etag?: string }

async function lerBlob(): Promise<Lido> {
  const { get, head, BlobNotFoundError } = await import('@vercel/blob')
  // O ETag do head() vem da API de controle e é o mesmo que o put(ifMatch) espera;
  // o ETag da leitura pelo CDN pode vir em outro formato.
  let etag: string
  try {
    etag = (await head(CAMINHO)).etag
  } catch (e) {
    if (e instanceof BlobNotFoundError) return { estado: estadoInicial() }
    throw e
  }
  const r = await get(CAMINHO, { access: 'private', useCache: false })
  if (!r) return { estado: estadoInicial() }
  const texto = await new Response(r.stream).text()
  return { estado: JSON.parse(texto) as Estado, etag }
}

async function salvarBlob(estado: Estado, etag?: string) {
  const { put } = await import('@vercel/blob')
  await put(CAMINHO, JSON.stringify(estado), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    ...(etag ? { ifMatch: etag } : {}),
  })
}

async function arquivoLocal() {
  const { join } = await import('node:path')
  return join(process.cwd(), '.dados-local.json')
}

async function lerLocal(): Promise<Lido> {
  const fs = await import('node:fs/promises')
  try {
    return { estado: JSON.parse(await fs.readFile(await arquivoLocal(), 'utf8')) as Estado }
  } catch {
    return { estado: estadoInicial() }
  }
}

async function salvarLocal(estado: Estado) {
  const fs = await import('node:fs/promises')
  await fs.writeFile(await arquivoLocal(), JSON.stringify(estado, null, 1))
}

const usaBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN)

export async function ler(): Promise<Estado> {
  return (usaBlob() ? await lerBlob() : await lerLocal()).estado
}

// Lê, aplica a mudança e salva. Se outra escrita aconteceu no meio
// (o PC e o site ao mesmo tempo), tenta de novo com o estado novo.
export async function mudar(fn: (e: Estado) => Estado): Promise<Estado> {
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    const lido = usaBlob() ? await lerBlob() : await lerLocal()
    const novo = fn(lido.estado)
    try {
      if (usaBlob()) await salvarBlob(novo, lido.etag)
      else await salvarLocal(novo)
      return novo
    } catch (err) {
      if (tentativa === 2 || !/precondition|412|etag/i.test(String(err))) throw err
      await new Promise((r) => setTimeout(r, 150 * (tentativa + 1)))
    }
  }
  throw new Error('Não consegui salvar.')
}
