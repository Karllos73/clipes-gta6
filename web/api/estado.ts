import type { Acao } from '../shared/tipos.js'
import { autorizado, json } from './_lib/auth.js'
import { ler, mudar } from './_lib/armazem.js'
import { aplicar, ErroAcao } from './_lib/estado.js'
import { caminhoVideo } from './_lib/pc.js'
import { dispararNuvem, nuvemTemTrabalho } from './_lib/nuvem.js'

// apaga o vídeo do clipe no Blob (se existir)
async function apagarVideo(n: number) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return
  const { del } = await import('@vercel/blob')
  await del(caminhoVideo(n)).catch((e) => console.error('apagar vídeo', n, e))
}

export async function GET(req: Request) {
  if (!autorizado(req)) return json({ erro: 'Faça login.' }, 401)
  return json(await ler())
}

export async function POST(req: Request) {
  if (!autorizado(req)) return json({ erro: 'Faça login.' }, 401)
  const acao = (await req.json().catch(() => null)) as Acao | null
  if (!acao || typeof acao.tipo !== 'string') return json({ erro: 'Pedido inválido.' }, 400)
  try {
    const novo = await mudar((e) => aplicar(e, acao))
    if (acao.tipo === 'revisao.rejeitar' || acao.tipo === 'fila.remover') await apagarVideo(acao.n)
    // clipe novo na fila: a nuvem começa a baixar na hora, sem esperar o agendamento
    if ((acao.tipo === 'fila.criar' || (acao.tipo === 'ideia.escolher' && acao.escolhida)) && nuvemTemTrabalho(novo)) await dispararNuvem()
    return json(novo)
  } catch (err) {
    if (err instanceof ErroAcao) return json({ erro: err.message }, 400)
    console.error(err)
    return json({ erro: 'Erro ao salvar. Tente de novo.' }, 500)
  }
}
