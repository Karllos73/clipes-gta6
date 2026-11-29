// Dados de exemplo do esboço. Nada aqui vem de API ainda: quando o back-end
// existir, estes tipos viram o contrato e os arrays viram chamadas.

export type Rede = 'tiktok' | 'shorts' | 'reels'
export type Estilo = 'split' | 'neon' | 'story' | 'goofy' | 'drop'
export type Categoria = 'humor' | 'ação' | 'missão' | 'easter egg' | 'curiosidade'

export const REDES: Record<Rede, { nome: string; cor: string }> = {
  tiktok: { nome: 'TikTok', cor: 'var(--ciano)' },
  shorts: { nome: 'YouTube Shorts', cor: 'var(--vermelho)' },
  reels: { nome: 'Instagram Reels', cor: 'var(--rosa)' },
}

export const ESTILOS: Record<Estilo, string> = {
  split: 'Palavra na emenda',
  neon: 'Karaokê neon',
  story: 'Recap com título',
  goofy: 'Goofy',
  drop: 'Drop',
}

export type Streamer = {
  login: string
  nome: string
  plataforma: 'twitch' | 'kick' | 'youtube'
  prioridade: 'alta' | 'média' | 'baixa'
  cam: string
  viewsMedias: number
}

export const STREAMERS: Streamer[] = [
  { login: 'cellbit', nome: 'Cellbit', plataforma: 'twitch', prioridade: 'alta', cam: 'em cima à direita (1392,174,528,294)', viewsMedias: 182000 },
  { login: 'alanzoka', nome: 'alanzoka', plataforma: 'twitch', prioridade: 'alta', cam: '(1502,496,384,256)', viewsMedias: 96000 },
  { login: 'gaules', nome: 'Gaules', plataforma: 'twitch', prioridade: 'média', cam: '(1500,345,380,239)', viewsMedias: 41000 },
  { login: 'baiano', nome: 'Baiano', plataforma: 'twitch', prioridade: 'média', cam: '(1550,425,350,220)', viewsMedias: 38000 },
  { login: 'tioorochi', nome: 'Tio Orochi', plataforma: 'twitch', prioridade: 'média', cam: 'muda por clipe', viewsMedias: 52000 },
  { login: 'coringa', nome: 'Coringa', plataforma: 'kick', prioridade: 'média', cam: 'conferir na fonte', viewsMedias: 33000 },
  { login: 'yayahuz', nome: 'yayah', plataforma: 'twitch', prioridade: 'baixa', cam: '(1486,482,408,272)', viewsMedias: 27000 },
]

export type Fonte = {
  id: string
  streamer: string
  titulo: string
  origem: 'twitch' | 'drive' | 'kick'
  duracao: string
  resolucao: 1080 | 1440 | 720
  data: string
  views: number
  categoria: Categoria
  alertas: string[]
  estado: 'novo' | 'na fila do PC' | 'baixado' | 'descartado'
}

export const FONTES: Fonte[] = [
  { id: '3761002210', streamer: 'Cellbit', titulo: 'Cellbit tenta fugir da polícia de jet ski e capota', origem: 'twitch', duracao: '0:58', resolucao: 1080, data: '28/11 23:10', views: 41200, categoria: 'ação', alertas: [], estado: 'novo' },
  { id: '3761002533', streamer: 'Cellbit', titulo: 'NPC xinga o Cellbit e ele perde a linha', origem: 'twitch', duracao: '0:44', resolucao: 1080, data: '28/11 22:41', views: 28900, categoria: 'humor', alertas: [], estado: 'novo' },
  { id: '3760998120', streamer: 'alanzoka', titulo: 'alanzoka acha o easter egg do jacaré no shopping', origem: 'twitch', duracao: '1:12', resolucao: 1440, data: '28/11 21:05', views: 19700, categoria: 'easter egg', alertas: [], estado: 'na fila do PC' },
  { id: '3760971004', streamer: 'Gaules', titulo: 'Gaules no tiroteio do posto', origem: 'twitch', duracao: '0:51', resolucao: 720, data: '28/11 19:33', views: 8800, categoria: 'ação', alertas: ['Só 720p'], estado: 'novo' },
  { id: '1aBcD-drive', streamer: 'Baiano', titulo: 'Baiano assalta a loja com a Lucia (Drive)', origem: 'drive', duracao: '1:04', resolucao: 1080, data: '28/11 18:20', views: 0, categoria: 'missão', alertas: [], estado: 'baixado' },
  { id: '3760950017', streamer: 'Tio Orochi', titulo: 'Tio Orochi assiste o final da missão 12', origem: 'twitch', duracao: '2:30', resolucao: 1080, data: '28/11 17:02', views: 15100, categoria: 'missão', alertas: ['Cutscene', 'Possível spoiler'], estado: 'novo' },
  { id: '88231-kick', streamer: 'Coringa', titulo: 'Coringa descobre que o carro anda sozinho', origem: 'kick', duracao: '0:39', resolucao: 1080, data: '28/11 15:47', views: 6400, categoria: 'curiosidade', alertas: [], estado: 'novo' },
]

export type Etapa = 'baixado' | 'transcrevendo' | 'renderizando' | 'em revisão'

export type ItemFila = {
  n: number
  streamer: string
  gancho: string
  estilo: Estilo
  duracao: number
  etapa: Etapa
  progresso: number
}

export const FILA: ItemFila[] = [
  { n: 195, streamer: 'alanzoka', gancho: 'SEM QUERER | DEU RÉ', estilo: 'split', duracao: 46, etapa: 'em revisão', progresso: 100 },
  { n: 196, streamer: 'alanzoka', gancho: 'O PLANO PERFEITO', estilo: 'story', duracao: 43, etapa: 'em revisão', progresso: 100 },
  { n: 197, streamer: 'alanzoka', gancho: 'ELE NÃO ESPERAVA', estilo: 'drop', duracao: 38, etapa: 'renderizando', progresso: 62 },
  { n: 198, streamer: 'Cellbit', gancho: 'CELLBIT VS NPC', estilo: 'goofy', duracao: 52, etapa: 'renderizando', progresso: 15 },
  { n: 199, streamer: 'Baiano', gancho: 'ASSALTO COM A LUCIA', estilo: 'neon', duracao: 58, etapa: 'transcrevendo', progresso: 40 },
  { n: 200, streamer: 'alanzoka', gancho: 'O JACARÉ DO SHOPPING', estilo: 'split', duracao: 61, etapa: 'baixado', progresso: 0 },
]

export type Post = {
  n: number
  rede: Rede
  dia: number // 0 = segunda
  hora: string
  legenda: string
  estado: 'agendado' | 'postado' | 'falhou' | 'manual'
  views?: number
}

export const SEMANA = ['Seg 30/11', 'Ter 01/12', 'Qua 02/12', 'Qui 03/12', 'Sex 04/12', 'Sáb 05/12', 'Dom 06/12']

export const POSTS: Post[] = [
  { n: 192, rede: 'tiktok', dia: 0, hora: '12:00', legenda: 'A yayah achou o carro do Brian no GTA 6 💚🚗', estado: 'postado', views: 48300 },
  { n: 192, rede: 'shorts', dia: 0, hora: '12:30', legenda: 'A yayah achou o carro do Brian no GTA 6 💚🚗', estado: 'postado', views: 12100 },
  { n: 193, rede: 'tiktok', dia: 0, hora: '19:00', legenda: '"Vamos pular junto, bebê"... e as minas roubaram o carro dele 💀', estado: 'postado', views: 131000 },
  { n: 193, rede: 'reels', dia: 0, hora: '19:30', legenda: '"Vamos pular junto, bebê"... e as minas roubaram o carro dele 💀', estado: 'falhou' },
  { n: 194, rede: 'tiktok', dia: 1, hora: '12:00', legenda: 'Plano B do alanzoka na fuga: "baby driver" 🔥', estado: 'agendado' },
  { n: 194, rede: 'shorts', dia: 1, hora: '12:30', legenda: 'Plano B do alanzoka na fuga: "baby driver" 🔥', estado: 'agendado' },
  { n: 194, rede: 'reels', dia: 1, hora: '18:00', legenda: 'Plano B do alanzoka na fuga: "baby driver" 🔥', estado: 'manual' },
  { n: 195, rede: 'tiktok', dia: 1, hora: '20:00', legenda: 'O alanzoka deu ré sem querer 😭', estado: 'agendado' },
  { n: 195, rede: 'shorts', dia: 2, hora: '12:00', legenda: 'O alanzoka deu ré sem querer 😭', estado: 'agendado' },
  { n: 196, rede: 'tiktok', dia: 2, hora: '19:00', legenda: 'O plano perfeito do alanzoka 🧠', estado: 'agendado' },
  { n: 196, rede: 'reels', dia: 3, hora: '12:00', legenda: 'O plano perfeito do alanzoka 🧠', estado: 'manual' },
]

export type Tendencia = {
  titulo: string
  fonte: string
  calor: 1 | 2 | 3
  gancho: string
  alerta?: string
}

export const TENDENCIAS: Tendencia[] = [
  { titulo: 'NPC "demoníaco" que não morre', fonte: 'Game Rant', calor: 3, gancho: 'ESSE NPC NÃO MORRE DE JEITO NENHUM 😈' },
  { titulo: 'NPC que sabe que está num jogo', fonte: 'UNILAD Tech', calor: 3, gancho: 'O NPC DESCOBRIU QUE TÁ NUM JOGO 🤯' },
  { titulo: 'Bugs virais: carro voando e polícia bugada', fonte: 'Gulf News', calor: 2, gancho: 'O GTA 6 BUGOU FEIO 💀' },
  { titulo: 'Acidentes cômicos e bichos', fonte: 'Critical Hits', calor: 2, gancho: 'O JACARÉ NÃO PERDOA 🐊' },
  { titulo: 'Perseguição policial (formato mais comum)', fonte: 'Shorts em alta', calor: 2, gancho: 'A POLÍCIA DO GTA 6 É OUTRO NÍVEL 😭' },
  { titulo: 'Shorts com NPC pelado', fonte: 'Shorts em alta', calor: 3, gancho: '—', alerta: 'Nudez: não usar' },
]

export type Estrategia = {
  conta: string
  rede: Rede
  oQueFaz: string
  resultado: string
}

export const ESTRATEGIAS: Estrategia[] = [
  { conta: 'ClipMadeHim', rede: 'shorts', oQueFaz: 'Tela 50/50, uma palavra por vez, ações entre *asteriscos*', resultado: '3,3 mi em 8 s' },
  { conta: 'Skyftbl', rede: 'shorts', oQueFaz: 'Frase que se monta palavra por palavra em neon, final escurecido com comentário', resultado: '5,8 mi em 44 s' },
  { conta: 'Goofy Recaps', rede: 'shorts', oQueFaz: 'Recap em capítulos, título verde com brilho, círculo vermelho', resultado: '3,9 mi em 38 s' },
  { conta: '@eugianko', rede: 'tiktok', oQueFaz: 'Cam em cima junto com o jogo, zoom no rosto no desfecho, música em alta', resultado: 'Formato meme' },
]

export const RESUMO = {
  proximoClipe: 201,
  proximoCompilado: 5,
  pcOnline: true,
  viewsSemana: 412000,
  seguidores: { tiktok: 8420, shorts: 3150, reels: 1980 },
  alertas: [
    'Instagram marcou 4 cortes como "conteúdo não original". Use edição mais forte (zoom, SFX, reação) nos Reels.',
    'Reels do clipe 193 falhou ao postar. Poste manualmente.',
  ],
}
