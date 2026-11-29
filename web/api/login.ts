import { json, senhaCerta, senhaConfigurada, tokenDa } from './_lib/auth.js'

export async function POST(req: Request) {
  const { senha } = (await req.json().catch(() => ({}))) as { senha?: string }
  if (typeof senha !== 'string' || !senhaCerta(senha)) {
    await new Promise((r) => setTimeout(r, 600)) // atrasa chute de senha
    return json({ erro: 'Senha errada.' }, 401)
  }
  return json({ token: tokenDa(senhaConfigurada()) })
}
