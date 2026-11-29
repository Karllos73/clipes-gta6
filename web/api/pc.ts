import type { ItemFila } from '../shared/tipos.js'
import { json } from './_lib/auth.js'
import { mudar } from './_lib/armazem.js'
import { aplicar, ErroAcao } from './_lib/estado.js'
import { caminhoVideo, pcAutorizado, urlAssinada } from './_lib/pc.js'

// GET: o PC avisa que está vivo e recebe o trabalho pendente.
export async function GET(req: Request) {
  if (!pcAutorizado(req)) return json({ erro: 'Token do PC inválido.' }, 401)
  const agora = new Date().toISOString()
  const estado = await mudar((e) => ({ ...e, pc: { ...e.pc, ultimoContato: agora } }))
  const tarefas = estado.fila.filter((f) => f.etapa === 'baixando' || f.etapa === 'baixado' || f.etapa === 'renderizando' || f.etapa === 'transcrevendo')
  return json({ tarefas, streamers: estado.streamers })
}

type Pedido =
  | { tipo: 'atualizar'; n: number; campos: Partial<Pick<ItemFila, 'etapa' | 'progresso' | 'duracao' | 'arquivo' | 'nota'>> }
  | { tipo: 'erro'; n: number; mensagem: string }
  | { tipo: 'upload'; n: number }

// POST: o PC conta o progresso, um erro, ou pede a URL para subir o vídeo pronto.
export async function POST(req: Request) {
  if (!pcAutorizado(req)) return json({ erro: 'Token do PC inválido.' }, 401)
  const p = (await req.json().catch(() => null)) as Pedido | null
  if (!p || typeof p.n !== 'number') return json({ erro: 'Pedido inválido.' }, 400)
  try {
    if (p.tipo === 'upload') {
      const url = await urlAssinada('put', caminhoVideo(p.n))
      if (!url) return json({ erro: 'Blob não configurado.' }, 500)
      return json({ url, pathname: caminhoVideo(p.n) })
    }
    if (p.tipo === 'erro') {
      await mudar((e) => {
        const s = aplicar(e, { tipo: 'fila.atualizar', n: p.n, campos: {} })
        const i = s.fila.find((f) => f.n === p.n)!
        i.nota = 'PC: ' + p.mensagem.slice(0, 300)
        return s
      })
      return json({ ok: true })
    }
    if (p.tipo === 'atualizar') {
      const { nota, ...campos } = p.campos
      await mudar((e) => {
        const s = aplicar(e, { tipo: 'fila.atualizar', n: p.n, campos })
        const i = s.fila.find((f) => f.n === p.n)!
        if (nota !== undefined) i.nota = nota || undefined
        else if (i.nota?.startsWith('PC: ')) i.nota = undefined // andou: some o erro antigo
        // quando o PC baixa, a fonte também conta como baixada
        if (campos.etapa === 'baixado' && i.fonteId) {
          const f = s.fontes.find((x) => x.id === i.fonteId)
          if (f) f.estado = 'baixado'
        }
        return s
      })
      return json({ ok: true })
    }
    return json({ erro: 'Tipo desconhecido.' }, 400)
  } catch (err) {
    if (err instanceof ErroAcao) return json({ erro: err.message }, 400)
    console.error(err)
    return json({ erro: 'Erro no servidor.' }, 500)
  }
}

