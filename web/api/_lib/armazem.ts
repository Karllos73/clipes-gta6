import type { Estado } from '../../shared/tipos.js'
import { estadoInicial } from './estado.js'
import { s3Gravar, s3LerTexto, usaS3 } from './s3.js'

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

async function lerS3(): Promise<Lido> {
  const o = await s3LerTexto(CAMINHO)
  if (!o) return { estado: estadoInicial() }
  return { estado: JSON.parse(o.texto) as Estado, etag: o.etag }
}

async function salvarS3(estado: Estado, etag?: string) {
  await s3Gravar(CAMINHO, JSON.stringify(estado), 'application/json', etag)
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

// Ordem: R2/S3 (se configurado) > Vercel Blob > arquivo local.
async function lerQualquer(): Promise<Lido> {
  if (usaS3()) return lerS3()
  if (usaBlob()) return lerBlob()
  return lerLocal()
}

async function salvarQualquer(estado: Estado, etag?: string) {
  if (usaS3()) return salvarS3(estado, etag)
  if (usaBlob()) return salvarBlob(estado, etag)
  return salvarLocal(estado)
}

export async function ler(): Promise<Estado> {
  return (await lerQualquer()).estado
}

// Lê, aplica a mudança e salva. Se outra escrita aconteceu no meio
// (o PC e o site ao mesmo tempo), tenta de novo com o estado novo.
export async function mudar(fn: (e: Estado) => Estado): Promise<Estado> {
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    const lido = await lerQualquer()
    const novo = fn(lido.estado)
    try {
      await salvarQualquer(novo, lido.etag)
      return novo
    } catch (err) {
      if (tentativa === 2 || !/precondition|412|etag/i.test(String(err))) throw err
      await new Promise((r) => setTimeout(r, 150 * (tentativa + 1)))
    }
  }
  throw new Error('Não consegui salvar.')
}
