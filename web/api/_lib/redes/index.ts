import type { Rede } from '../../../shared/tipos.js'
import { instagram } from './instagram.js'
import { tiktok } from './tiktok.js'
import type { Conector } from './tipos.js'
import { youtube } from './youtube.js'

export const CONECTORES: Record<Rede, Conector> = { shorts: youtube, reels: instagram, tiktok }
