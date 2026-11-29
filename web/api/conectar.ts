import { createHmac, timingSafeEqual } from 'node:crypto'
import type { Rede } from '../shared/tipos.js'
import { senhaConfigurada, tokenDa } from './_lib/auth.js'
import { mudar } from './_lib/armazem.js'
import { CONECTORES } from './_lib/redes/index.js'
import { salvarTokens } from './_lib/segredos.js'

// Login nas redes (OAuth). O site abre /api/conectar?rede=reels&t=<token do painel>;
// a rede volta para cá com ?code=...&state=... e o token fica guardado no Blob.

const REDES: Rede[] = ['tiktok', 'shorts', 'reels']

function assinar(texto: string) {
  return createHmac('sha256', senhaConfigurada()).update('oauth|' + texto).digest('base64url').slice(0, 32)
}

function pagina(titulo: string, msg: string, ok: boolean, status = 200) {
  const cor = ok ? '#45e08a' : '#ff5a5a'
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${titulo}</title>
<body style="background:#0f0a1c;color:#f3eefe;font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;padding:16px">
<div style="max-width:420px;border:1px solid #33265a;background:#1a1230;border-radius:12px;padding:22px">
<h1 style="font-size:20px;margin:0 0 8px;color:${cor}">${titulo}</h1><p style="color:#b6a9d6">${msg}</p>
<a href="/#ajustes" style="color:#2ee6f0">Voltar para o painel</a></div></body>`
  return new Response(html, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } })
}

const escapar = (s: string) => s.replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]!)

export async function GET(req: Request) {
  const url = new URL(req.url)
  const redirect = `${url.origin}/api/conectar`
  const p = url.searchParams

  // 1) começo: veio do botão "Conectar" do site
  if (p.get('rede')) {
    const rede = p.get('rede') as Rede
    const t = p.get('t') ?? ''
    const certo = tokenDa(senhaConfigurada())
    if (t.length !== certo.length || !timingSafeEqual(Buffer.from(t), Buffer.from(certo))) return pagina('Faça login', 'Abra o painel e entre com a senha antes de conectar.', false, 401)
    if (!REDES.includes(rede)) return pagina('Rede desconhecida', '', false, 400)
    const c = CONECTORES[rede]
    if (!c.configurado()) return pagina(`${c.nome} ainda não configurado`, 'Faltam as chaves do app dessa rede nas variáveis da Vercel.', false, 400)
    const corpo = `${rede}.${Date.now()}`
    return Response.redirect(c.urlAutorizacao(redirect, `${corpo}.${assinar(corpo)}`), 302)
  }

  // 2) volta da rede
  const state = p.get('state') ?? ''
  const [rede, quando, assinatura] = state.split('.') as [Rede, string, string]
  if (!REDES.includes(rede) || !assinatura || assinar(`${rede}.${quando}`) !== assinatura || Date.now() - Number(quando) > 30 * 60_000) {
    return pagina('Link expirado', 'Comece de novo pelo botão Conectar no painel.', false, 400)
  }
  const c = CONECTORES[rede]
  if (p.get('error')) return pagina(`${c.nome} recusou`, escapar(p.get('error_description') ?? p.get('error') ?? ''), false, 400)
  const code = p.get('code')
  if (!code) return pagina('Faltou o código', 'A rede não mandou o código de autorização.', false, 400)
  try {
    const tokens = await c.trocarCodigo(code, redirect)
    await salvarTokens(rede, tokens)
    const agora = new Date().toISOString()
    await mudar((e) => ({ ...e, contas: { ...e.contas, [rede]: { nome: tokens.nome, conectadoEm: agora } }, atualizadoEm: agora }))
    return pagina(`${c.nome} conectado`, `Conta ${escapar(tokens.nome ?? '')} ligada ao painel. Os próximos posts dessa rede saem sozinhos no horário.`, true)
  } catch (err) {
    console.error(err)
    return pagina(`Não deu para conectar o ${c.nome}`, escapar(err instanceof Error ? err.message : String(err)), false, 502)
  }
}
