import type { Acao, Estado, Estilo, Fonte, Post } from '../../shared/tipos.js'

// Estado inicial com o que já se sabe do canal (CONTEXTO.md e tendencias/2026-11-28.md).
export function estadoInicial(): Estado {
  const agora = new Date().toISOString()
  return {
    versao: 1,
    numeracao: { proximoClipe: 195, proximoCompilado: 5 },
    streamers: [
      { login: 'cellbit', nome: 'Cellbit', plataforma: 'twitch', prioridade: 'alta', cam: 'em cima à direita (1392,174,528,294) ou (1460,175,420,280)' },
      { login: 'alanzoka', nome: 'alanzoka', plataforma: 'twitch', prioridade: 'alta', cam: '(1502,496,384,256) ou (1500,276,384,256)' },
      { login: 'gaules', nome: 'Gaules', plataforma: 'twitch', prioridade: 'média', cam: '(1500,345,380,239)' },
      { login: 'baiano', nome: 'Baiano', plataforma: 'twitch', prioridade: 'média', cam: '(1550,425,350,220), jogo (0,0,1500,844)' },
      { login: 'tioorochi', nome: 'Tio Orochi', plataforma: 'twitch', prioridade: 'média', cam: 'muda por clipe; jogo (0,0,1600,900)' },
      { login: 'coringa', nome: 'Coringa', plataforma: 'kick', prioridade: 'média', cam: 'conferir na fonte' },
      { login: 'yayahuz', nome: 'yayah', plataforma: 'twitch', prioridade: 'baixa', cam: '(1486,482,408,272)' },
    ],
    fontes: [],
    fila: [],
    posts: [],
    tendencias: {
      data: '2026-11-28',
      itens: [
        { titulo: 'NPC "demoníaco" que não morre', fonte: 'Game Rant', url: 'https://gamerant.com/gta-6-strange-demonic-npc-encounter/', calor: 3, gancho: 'ESSE NPC NÃO MORRE DE JEITO NENHUM 😈' },
        { titulo: 'NPC que sabe que está num jogo', fonte: 'UNILAD Tech', calor: 3, gancho: 'O NPC DESCOBRIU QUE TÁ NUM JOGO 🤯' },
        { titulo: 'Bugs virais: carro voando e polícia bugada', fonte: 'Gulf News', calor: 2, gancho: 'O GTA 6 BUGOU FEIO 💀' },
        { titulo: 'Acidentes cômicos e bichos', fonte: 'Critical Hits', url: 'https://criticalhits.com.br/games/gta-6-vira-palco-de-acidentes-comicos-e-encontros-selvagens/', calor: 2, gancho: 'O JACARÉ NÃO PERDOA 🐊' },
        { titulo: 'Perseguição policial (formato mais comum)', fonte: 'Shorts em alta', calor: 2, gancho: 'A POLÍCIA DO GTA 6 É OUTRO NÍVEL 😭' },
        { titulo: 'Shorts com NPC pelado', fonte: 'Shorts em alta', calor: 3, gancho: '—', alerta: 'Nudez: não usar' },
      ],
    },
    estrategias: [
      { conta: 'ClipMadeHim', rede: 'shorts', oQueFaz: 'Tela 50/50, uma palavra por vez, ações entre *asteriscos*', resultado: '3,3 mi em 8 s' },
      { conta: 'Skyftbl', rede: 'shorts', oQueFaz: 'Frase que se monta palavra por palavra em neon, final escurecido com comentário', resultado: '5,8 mi em 44 s' },
      { conta: 'Goofy Recaps', rede: 'shorts', oQueFaz: 'Recap em capítulos, título verde com brilho, círculo vermelho', resultado: '3,9 mi em 38 s' },
      { conta: '@eugianko', rede: 'tiktok', oQueFaz: 'Cam em cima junto com o jogo, zoom no rosto no desfecho, música em alta', resultado: 'Formato meme' },
    ],
    alertas: ['Instagram marcou 4 cortes como "conteúdo não original". Use edição mais forte (zoom, SFX, reação) nos Reels.'],
    pc: {},
    atualizadoEm: agora,
  }
}

export class ErroAcao extends Error {}

function origemDaUrl(url: string): Fonte['origem'] {
  if (/drive\.google|usercontent\.google/.test(url)) return 'drive'
  if (/kick\.com/.test(url)) return 'kick'
  if (/youtu\.?be/.test(url)) return 'youtube'
  if (/twitch\.tv/.test(url)) return 'twitch'
  throw new ErroAcao('Link não reconhecido. Use Twitch, Kick, YouTube ou Google Drive.')
}

const id = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

// Aplica uma ação e devolve o novo estado. Não salva nada.
export function aplicar(e: Estado, a: Acao): Estado {
  const agora = new Date().toISOString()
  const s: Estado = structuredClone(e)
  const item = (n: number) => {
    const i = s.fila.find((f) => f.n === n)
    if (!i) throw new ErroAcao(`Clipe #${n} não está na fila.`)
    return i
  }

  switch (a.tipo) {
    case 'fonte.adicionar': {
      const url = a.url.trim()
      if (!/^https:\/\//.test(url)) throw new ErroAcao('O link precisa começar com https://')
      if (s.fontes.some((f) => f.url === url)) throw new ErroAcao('Esse link já está na lista.')
      const origem = origemDaUrl(url)
      s.fontes.unshift({
        id: id(), url, origem, streamer: a.streamer?.trim() || '?', titulo: a.titulo?.trim() || (origem === 'drive' ? 'Vídeo do Google Drive' : 'Clipe adicionado por link'),
        criadoEm: agora, alertas: ['Conferir qualidade e conteúdo'], estado: 'novo',
      })
      break
    }
    case 'fonte.estado': {
      const f = s.fontes.find((x) => x.id === a.id)
      if (!f) throw new ErroAcao('Fonte não encontrada.')
      f.estado = a.estado
      break
    }
    case 'fila.criar': {
      const f = s.fontes.find((x) => x.id === a.fonteId)
      if (!f) throw new ErroAcao('Fonte não encontrada.')
      const n = s.numeracao.proximoClipe
      s.numeracao.proximoClipe = n + 1
      s.fila.push({
        n, fonteId: f.id, url: f.url, streamer: f.streamer, gancho: a.gancho.trim() || f.titulo.toUpperCase(), estilo: a.estilo,
        duracao: f.duracao, etapa: f.estado === 'baixado' ? 'baixado' : 'baixando', progresso: 0, atualizadoEm: agora,
      })
      if (f.estado === 'novo') f.estado = 'na fila do PC'
      break
    }
    case 'ideia.escolher': {
      const ideia = s.semana?.ideias.find((x) => x.id === a.id)
      if (!ideia) throw new ErroAcao('Ideia não encontrada.')
      if (!a.escolhida) {
        // desfaz: tira da fila só se ainda nem começou a edição
        const i = ideia.n !== undefined ? s.fila.find((f) => f.n === ideia.n) : undefined
        if (i && i.etapa !== 'baixando' && i.etapa !== 'baixado') throw new ErroAcao(`O clipe #${i.n} dessa ideia já está sendo editado. Rejeite na Revisão se não quiser.`)
        if (i) {
          s.fila = s.fila.filter((f) => f !== i)
          const f = s.fontes.find((x) => x.id === i.fonteId)
          if (f && f.estado === 'na fila do PC') f.estado = 'novo'
        }
        ideia.escolhida = false
        ideia.n = undefined
        break
      }
      ideia.escolhida = true
      if (!ideia.url || ideia.n !== undefined) break // sem link: só marca; você acha o clipe em Buscar VODs
      let f = s.fontes.find((x) => x.url === ideia.url)
      if (!f) {
        f = { id: id(), streamer: ideia.streamer?.trim() || '?', titulo: ideia.titulo, origem: origemDaUrl(ideia.url), url: ideia.url,
          criadoEm: agora, categoria: ideia.categoria, alertas: [], estado: 'novo' }
        s.fontes.unshift(f)
      }
      // estilo: o sugerido, ou um diferente do último clipe da fila (variar sempre)
      const estilos: Estilo[] = ['split', 'neon', 'story', 'goofy', 'drop']
      const ultimo = s.fila[s.fila.length - 1]?.estilo
      const estilo = ideia.estilo && estilos.includes(ideia.estilo) ? ideia.estilo : estilos[(estilos.indexOf(ultimo ?? 'drop') + 1) % estilos.length]
      const n = s.numeracao.proximoClipe
      s.numeracao.proximoClipe = n + 1
      s.fila.push({ n, fonteId: f.id, url: f.url, streamer: f.streamer, gancho: ideia.gancho || ideia.titulo.toUpperCase(), estilo,
        etapa: f.estado === 'baixado' ? 'baixado' : 'baixando', progresso: 0, ideia: ideia.id, atualizadoEm: agora })
      if (f.estado === 'novo') f.estado = 'na fila do PC'
      ideia.n = n
      break
    }
    case 'fila.atualizar': {
      Object.assign(item(a.n), a.campos, { atualizadoEm: agora })
      break
    }
    case 'fila.remover': {
      item(a.n)
      s.fila = s.fila.filter((f) => f.n !== a.n)
      break
    }
    case 'revisao.aprovar': {
      const i = item(a.n)
      if (!a.redes.length) throw new ErroAcao('Escolha pelo menos uma rede.')
      if (Number.isNaN(Date.parse(a.quando))) throw new ErroAcao('Data inválida.')
      const titulo = a.tituloShorts?.trim()
      if (a.redes.includes('shorts') && titulo && titulo.length > 100) throw new ErroAcao('O título do Shorts passa de 100 caracteres.')
      i.etapa = 'aprovado'
      i.legenda = a.legenda
      i.nota = undefined
      i.atualizadoEm = agora
      // Rede com conta conectada sai sozinha; as outras ficam "manual" (você posta).
      a.redes.forEach((rede, k) => {
        const quando = new Date(Date.parse(a.quando) + k * 30 * 60_000).toISOString()
        const legenda = a.legendas?.[rede]?.trim() || a.legenda
        const p: Post = { id: id(), n: a.n, rede, quando, legenda, estado: s.contas?.[rede] ? 'agendado' : 'manual' }
        if (rede === 'shorts' && titulo) p.titulo = titulo
        if (rede === 'tiktok' && p.estado === 'agendado') p.aviso = 'Falta escolher a privacidade e as opções do TikTok antes de postar.'
        s.posts.push(p)
      })
      break
    }
    case 'revisao.rejeitar': {
      // tira da fila e dos posts que ainda não saíram; o vídeo é apagado pela API
      const i = item(a.n)
      s.fila = s.fila.filter((f) => f.n !== a.n)
      s.posts = s.posts.filter((p) => p.n !== a.n || p.estado === 'postado')
      if (i.fonteId) {
        const f = s.fontes.find((x) => x.id === i.fonteId)
        if (f) f.estado = 'descartado'
      }
      const arquivo = i.externo ?? `clipe-${a.n}.mp4`
      s.rejeitados = [...(s.rejeitados ?? []).filter((x) => x !== arquivo), arquivo]
      break
    }
    case 'revisao.refazer': {
      const i = item(a.n)
      i.etapa = 'renderizando'
      i.progresso = 0
      i.nota = a.nota.trim() || 'Refazer'
      i.atualizadoEm = agora
      break
    }
    case 'post.estado': {
      const p = s.posts.find((x) => x.id === a.id)
      if (!p) throw new ErroAcao('Post não encontrado.')
      p.estado = a.estado
      if (a.estado !== 'falhou') p.erro = undefined
      if (a.views !== undefined) p.views = a.views
      break
    }
    case 'post.tiktok': {
      const p = s.posts.find((x) => x.id === a.id)
      if (!p || p.rede !== 'tiktok') throw new ErroAcao('Post do TikTok não encontrado.')
      if (!a.tiktok.privacidade) throw new ErroAcao('Escolha quem pode ver o vídeo.')
      p.tiktok = { ...a.tiktok }
      if (p.aviso?.startsWith('Falta escolher')) p.aviso = undefined
      break
    }
    case 'post.reagendar': {
      const p = s.posts.find((x) => x.id === a.id)
      if (!p) throw new ErroAcao('Post não encontrado.')
      if (Number.isNaN(Date.parse(a.quando))) throw new ErroAcao('Data inválida.')
      p.quando = new Date(a.quando).toISOString()
      if (p.estado === 'falhou') p.estado = s.contas?.[p.rede] ? 'agendado' : 'manual'
      p.erro = undefined
      break
    }
    case 'post.remover':
      s.posts = s.posts.filter((p) => p.id !== a.id)
      break
    case 'modo.edicao':
      if (a.modo !== 'pc' && a.modo !== 'nuvem') throw new ErroAcao('Modo inválido.')
      s.modoEdicao = a.modo
      break
    case 'numeracao':
      if (!(a.proximoClipe > 0 && a.proximoCompilado > 0)) throw new ErroAcao('Números inválidos.')
      s.numeracao = { proximoClipe: Math.floor(a.proximoClipe), proximoCompilado: Math.floor(a.proximoCompilado) }
      break
    case 'streamer.salvar': {
      const st = a.streamer
      if (!/^[a-z0-9_]{2,30}$/.test(st.login)) throw new ErroAcao('Login inválido (só letras minúsculas, números e _).')
      const k = s.streamers.findIndex((x) => x.login === st.login)
      if (k >= 0) s.streamers[k] = st
      else s.streamers.push(st)
      break
    }
    case 'streamer.remover':
      s.streamers = s.streamers.filter((x) => x.login !== a.login)
      break
    case 'alerta.remover':
      s.alertas = s.alertas.filter((x) => x !== a.texto)
      break
    default:
      throw new ErroAcao('Ação desconhecida.')
  }
  s.atualizadoEm = agora
  return s
}
