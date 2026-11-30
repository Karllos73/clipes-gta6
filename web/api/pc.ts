import type { Estilo, ItemFila } from '../shared/tipos.js'
import { json } from './_lib/auth.js'
import { ler, mudar } from './_lib/armazem.js'
import { aplicar, ErroAcao } from './_lib/estado.js'
import { CAMINHO_PACOTE, caminhoVideo, pcAutorizado, urlAssinada } from './_lib/pc.js'

// GET: o PC avisa que está vivo e recebe o trabalho pendente.
export async function GET(req: Request) {
  if (!pcAutorizado(req)) return json({ erro: 'Token do PC inválido.' }, 401)
  const agora = new Date().toISOString()
  // ?quem=nuvem: GitHub Actions. Sem nada: o agente do PC. Cada um só recebe a fila no modo dele.
  const nuvem = new URL(req.url).searchParams.get('quem') === 'nuvem'
  const estado = nuvem ? await ler() : await mudar((e) => ({ ...e, pc: { ...e.pc, ultimoContato: agora } }))
  const meu = (estado.modoEdicao ?? 'pc') === (nuvem ? 'nuvem' : 'pc')
  const tarefas = !meu ? [] : estado.fila.filter((f) => f.etapa === 'baixando' || f.etapa === 'baixado' || f.etapa === 'renderizando' || f.etapa === 'transcrevendo')
  return json({ tarefas, streamers: estado.streamers, rejeitados: estado.rejeitados ?? [], naFila: estado.fila.map((f) => f.n) })
}

type Pedido =
  | { tipo: 'atualizar'; n: number; campos: Partial<Pick<ItemFila, 'etapa' | 'progresso' | 'duracao' | 'arquivo' | 'nota'>> }
  | { tipo: 'erro'; n: number; mensagem: string }
  | { tipo: 'upload'; n: number }
  | { tipo: 'pacote'; n: number; operacao: 'put' | 'get' } // pacote de sfx/músicas/fontes para a nuvem
  | { tipo: 'movido'; n: number; arquivo: string } // o PC já tirou o arquivo rejeitado da pasta prontos
  | { tipo: 'reservar'; n: number } // n = número no nome do arquivo (0 se não tiver)
  | { tipo: 'importar'; n: number; arquivo: string; legenda?: string; streamer?: string; estilo?: string; duracao?: number }

const ESTILOS: Estilo[] = ['split', 'neon', 'story', 'goofy', 'drop']

// POST: o PC conta o progresso, um erro, ou pede a URL para subir o vídeo pronto.
export async function POST(req: Request) {
  if (!pcAutorizado(req)) return json({ erro: 'Token do PC inválido.' }, 401)
  const p = (await req.json().catch(() => null)) as Pedido | null
  if (!p || typeof p.n !== 'number') return json({ erro: 'Pedido inválido.' }, 400)
  try {
    // vídeo editado fora do site (pasta "prontos"): reserva um número e devolve onde subir
    if (p.tipo === 'pacote') {
      const url = await urlAssinada(p.operacao === 'put' ? 'put' : 'get', CAMINHO_PACOTE, 'application/zip')
      if (!url) return json({ erro: 'Blob não configurado.' }, 500)
      return json({ url, pathname: CAMINHO_PACOTE })
    }
    if (p.tipo === 'movido') {
      await mudar((e) => ({ ...e, rejeitados: (e.rejeitados ?? []).filter((x) => x !== p.arquivo) }))
      return json({ ok: true })
    }
    if (p.tipo === 'reservar') {
      let n = 0
      await mudar((e) => {
        const usado = (k: number) => e.fila.some((f) => f.n === k) || e.posts.some((x) => x.n === k)
        n = p.n > 0 && !usado(p.n) ? p.n : e.numeracao.proximoClipe
        while (usado(n)) n++
        return { ...e, numeracao: { ...e.numeracao, proximoClipe: Math.max(e.numeracao.proximoClipe, n + 1) } }
      })
      const url = await urlAssinada('put', caminhoVideo(n))
      if (!url) return json({ erro: 'Blob não configurado.' }, 500)
      return json({ n, url, pathname: caminhoVideo(n) })
    }
    if (p.tipo === 'importar') {
      const agora = new Date().toISOString()
      await mudar((e) => {
        const s = structuredClone(e)
        if (s.fila.some((f) => f.n === p.n)) return s
        const legenda = p.legenda?.trim() || undefined
        const gancho = (legenda?.split(/Créditos:|#/)[0] ?? p.arquivo).replace(/["“”]/g, '').trim().slice(0, 60).toUpperCase() || `CLIPE ${p.n}`
        s.fila.push({
          n: p.n, streamer: p.streamer?.trim() || '?', gancho, estilo: ESTILOS.includes(p.estilo as Estilo) ? (p.estilo as Estilo) : 'split',
          duracao: p.duracao, etapa: 'em revisão', progresso: 100, legenda, arquivo: caminhoVideo(p.n), externo: p.arquivo.slice(0, 120), atualizadoEm: agora,
        })
        return s
      })
      return json({ ok: true })
    }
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

