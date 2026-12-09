// Armazenamento compatível com S3 (Cloudflare R2). Substitui o Vercel Blob,
// que no plano grátis bloqueia a loja por ~30 dias quando passa de algum limite.
// Variáveis na Vercel: S3_ENDPOINT, S3_BUCKET, S3_KEY_ID, S3_SECRET (S3_REGION opcional, padrão "auto").
import { AwsClient } from 'aws4fetch'

export const usaS3 = () =>
  Boolean(process.env.S3_ENDPOINT && process.env.S3_BUCKET && process.env.S3_KEY_ID && process.env.S3_SECRET)

let cli: AwsClient | undefined
function cliente() {
  cli ??= new AwsClient({
    accessKeyId: process.env.S3_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET!,
    service: 's3',
    region: process.env.S3_REGION || 'auto',
  })
  return cli
}

function urlDe(chave: string) {
  const base = process.env.S3_ENDPOINT!.replace(/\/+$/, '')
  return `${base}/${process.env.S3_BUCKET}/${chave.split('/').map(encodeURIComponent).join('/')}`
}

async function falha(r: Response, oque: string): Promise<never> {
  const texto = (await r.text().catch(() => '')).slice(0, 300)
  throw new Error(`S3 ${oque} ${r.status}: ${texto}`)
}

// Lê um objeto. null se não existir.
export async function s3Ler(chave: string): Promise<{ resp: Response; etag?: string } | null> {
  const r = await cliente().fetch(urlDe(chave), { method: 'GET' })
  if (r.status === 404) return null
  if (!r.ok) await falha(r, `ler ${chave}`)
  return { resp: r, etag: r.headers.get('etag') ?? undefined }
}

export async function s3LerTexto(chave: string): Promise<{ texto: string; etag?: string } | null> {
  const o = await s3Ler(chave)
  return o ? { texto: await o.resp.text(), etag: o.etag } : null
}

// Grava. Com ifMatch, só grava se ninguém mudou o objeto desde a leitura (senão erro 412).
export async function s3Gravar(chave: string, corpo: string, tipo: string, ifMatch?: string) {
  const headers: Record<string, string> = { 'content-type': tipo }
  if (ifMatch) headers['if-match'] = ifMatch
  const r = await cliente().fetch(urlDe(chave), { method: 'PUT', body: corpo, headers })
  if (!r.ok) await falha(r, `gravar ${chave}`)
}

export async function s3Apagar(chave: string) {
  const r = await cliente().fetch(urlDe(chave), { method: 'DELETE' })
  if (!r.ok && r.status !== 404) await falha(r, `apagar ${chave}`)
}

// URL assinada (padrão 1h) para subir (PUT) ou baixar/assistir (GET) sem expor a chave.
export async function s3Assinar(operacao: 'put' | 'get', chave: string, segundos = 3600): Promise<string> {
  const u = new URL(urlDe(chave))
  u.searchParams.set('X-Amz-Expires', String(segundos))
  const req = await cliente().sign(u.toString(), { method: operacao === 'put' ? 'PUT' : 'GET', aws: { signQuery: true } })
  return req.url
}
