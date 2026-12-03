// Tipos compartilhados entre o site (src/) e a API (api/).

export type Rede = 'tiktok' | 'shorts' | 'reels'
export type Estilo = 'split' | 'neon' | 'story' | 'goofy' | 'drop'
export type Categoria = 'humor' | 'ação' | 'missão' | 'easter egg' | 'curiosidade'

export type Streamer = {
  login: string
  nome: string
  plataforma: 'twitch' | 'kick' | 'youtube'
  prioridade: 'alta' | 'média' | 'baixa'
  cam: string
}

export type EstadoFonte = 'novo' | 'na fila do PC' | 'baixado' | 'descartado'

export type Fonte = {
  id: string
  streamer: string
  titulo: string
  origem: 'twitch' | 'drive' | 'kick' | 'youtube'
  url: string
  duracao?: number // segundos
  resolucao?: number // altura em px; vazio = ainda não conferido
  criadoEm: string // ISO
  views?: number
  categoria?: Categoria
  alertas: string[]
  estado: EstadoFonte
}

export type Etapa = 'baixando' | 'baixado' | 'transcrevendo' | 'renderizando' | 'em revisão' | 'aprovado'

export type ItemFila = {
  n: number
  fonteId?: string
  url?: string // link da fonte, para o PC baixar
  streamer: string
  gancho: string
  estilo: Estilo
  duracao?: number
  etapa: Etapa
  progresso: number
  legenda?: string
  nota?: string // pedido de ajuste da revisão
  arquivo?: string // caminho do vídeo pronto (no PC ou na nuvem)
  externo?: string // nome do arquivo quando veio pronto da pasta "prontos" do PC
  legendas?: Partial<Record<Rede, string>> // social-media: legenda própria de cada rede
  tituloShorts?: string // social-media: título sugerido para o Shorts
  ideia?: string // id da ideia da semana que originou o clipe
  atualizadoEm: string
}

export type EstadoPost = 'agendado' | 'postando' | 'postado' | 'falhou' | 'manual'

export type Comercial = 'nenhum' | 'propria' | 'parceria'

export type AjustesTiktok = {
  privacidade: string // um dos privacy_level_options do criador; sem padrão (regra do TikTok)
  comentarios: boolean
  dueto: boolean
  stitch: boolean
  comercial: Comercial
}

export type Post = {
  id: string
  n: number
  rede: Rede
  quando: string // ISO, horário local de Fortaleza convertido
  legenda: string
  estado: EstadoPost
  views?: number
  erro?: string
  aviso?: string
  link?: string
  tentouEm?: string
  tiktok?: AjustesTiktok
  titulo?: string // só Shorts: título do vídeo (o YouTube aceita no máximo 100 caracteres)
}

export type Tendencia = {
  titulo: string
  fonte: string
  url?: string
  calor: 1 | 2 | 3
  gancho: string
  alerta?: string
}

// Ideia da rotina semanal: o pesquisador traz 10, o Ruann escolhe de 3 a 5 no painel.
export type Ideia = {
  id: string
  titulo: string // a ideia em uma linha
  porque: string // o que viralizou e embasa a ideia
  gancho: string // texto do tema que abre o vídeo
  categoria?: Categoria
  streamer?: string
  url?: string // clipe ou VOD da Twitch (com ?t= ou trecho) para a nuvem baixar
  estilo?: Estilo
  escolhida?: boolean
  n?: number // número do clipe na fila depois de escolhida
}

export type Semana = {
  data: string // AAAA-MM-DD da segunda-feira
  ideias: Ideia[]
  analise?: string[] // resumo do analista sobre a semana anterior, um ponto por linha
}

export type Estrategia = {
  conta: string
  rede: Rede
  oQueFaz: string
  resultado: string
}

export type Estado = {
  versao: 1
  numeracao: { proximoClipe: number; proximoCompilado: number }
  streamers: Streamer[]
  fontes: Fonte[]
  fila: ItemFila[]
  posts: Post[]
  tendencias: { data: string; itens: Tendencia[] }
  estrategias: Estrategia[]
  alertas: string[]
  pc: { ultimoContato?: string }
  busca?: { ultima: string; encontrados: number; erro?: string }
  contas?: Partial<Record<Rede, { nome?: string; conectadoEm: string }>>
  modoEdicao?: 'pc' | 'nuvem' // quem edita os clipes da fila: o agente do PC ou o GitHub + Claude na nuvem
  semana?: Semana // rotina semanal do time (pesquisador + analista)
  rejeitados?: string[] // arquivos da pasta "prontos" que o PC deve mover para prontos/rejeitados
  atualizadoEm: string
}

// Ações que o site manda para a API. Toda mudança passa por aqui.
export type Acao =
  | { tipo: 'fonte.adicionar'; url: string; streamer?: string; titulo?: string }
  | { tipo: 'fonte.estado'; id: string; estado: EstadoFonte }
  | { tipo: 'fila.criar'; fonteId: string; estilo: Estilo; gancho: string }
  | { tipo: 'fila.atualizar'; n: number; campos: Partial<Pick<ItemFila, 'estilo' | 'gancho' | 'etapa' | 'progresso' | 'duracao' | 'arquivo'>> }
  | { tipo: 'fila.remover'; n: number }
  | { tipo: 'revisao.aprovar'; n: number; legenda: string; redes: Rede[]; quando: string; tituloShorts?: string; legendas?: Partial<Record<Rede, string>> }
  | { tipo: 'revisao.refazer'; n: number; nota: string }
  | { tipo: 'revisao.rejeitar'; n: number }
  | { tipo: 'post.estado'; id: string; estado: EstadoPost; views?: number }
  | { tipo: 'post.reagendar'; id: string; quando: string }
  | { tipo: 'post.tiktok'; id: string; tiktok: AjustesTiktok }
  | { tipo: 'post.remover'; id: string }
  | { tipo: 'modo.edicao'; modo: 'pc' | 'nuvem' }
  | { tipo: 'numeracao'; proximoClipe: number; proximoCompilado: number }
  | { tipo: 'streamer.salvar'; streamer: Streamer }
  | { tipo: 'streamer.remover'; login: string }
  | { tipo: 'alerta.remover'; texto: string }
  | { tipo: 'ideia.escolher'; id: string; escolhida: boolean }
