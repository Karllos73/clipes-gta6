import { s3Assinar, usaS3 } from './s3.js'
import { timingSafeEqual } from 'node:crypto'

// O programa do PC se identifica com PC_TOKEN (diferente da senha do site).
export function pcAutorizado(req: Request): boolean {
  const esperado = process.env.PC_TOKEN ?? (process.env.VERCEL ? '' : 'local-pc')
  const veio = req.headers.get('x-pc-token') ?? ''
  if (!esperado || !veio) return false
  const a = Buffer.from(esperado)
  const b = Buffer.from(veio)
  return a.length === b.length && timingSafeEqual(a, b)
}

export const caminhoVideo = (n: number) => `videos/${n}.mp4`
export const CAMINHO_PACOTE = 'assets/pacote.zip' // sfx, músicas, emojis e fontes que o PC manda para a nuvem renderizar

// URLs assinadas do Vercel Blob privado: o PC sobe o vídeo e o site assiste sem expor o token.
export async function urlAssinada(operacao: 'put' | 'get', pathname: string, tipo = 'video/mp4'): Promise<string | null> {
  if (usaS3()) return s3Assinar(operacao, pathname)
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null
  const { issueSignedToken, presignUrl } = await import('@vercel/blob')
  const validUntil = Date.now() + 60 * 60_000
  const tok = await issueSignedToken({ pathname, operations: [operacao], validUntil })
  const { presignedUrl } = await presignUrl(tok, {
    operation: operacao,
    pathname,
    access: 'private',
    validUntil,
    ...(operacao === 'put' ? { allowOverwrite: true, maximumSizeInBytes: 500 * 1024 * 1024, allowedContentTypes: [tipo] } : {}),
  })
  return presignedUrl
}
