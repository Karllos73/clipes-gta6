import type { Estado } from '../../shared/tipos.js'

// Dispara o workflow "Edição na nuvem" (nuvem.yml) no GitHub, que baixa e transcreve
// os clipes da fila. O agendamento do próprio GitHub falha muito, então a Vercel dispara:
// de hora em hora (cron do /api/publicar), quando o painel é aberto e quando um clipe entra na fila.
// Precisa da variável GITHUB_TOKEN na Vercel (token fine-grained só deste repositório, com Actions: leitura e escrita).
const REPO = process.env.GITHUB_REPO || 'Karllos73/clipes-gta6'

// Erro da nuvem nas últimas 6 h: o nuvem.py só tenta de novo depois disso, então não adianta disparar.
const falhouAgora = (nota: string | undefined, quando: string) =>
  (nota ?? '').startsWith('PC: nuvem:') && Date.now() - Date.parse(quando) < 6 * 3600_000

export function nuvemTemTrabalho(e: Estado) {
  if ((e.modoEdicao ?? 'pc') !== 'nuvem') return false
  return e.fila.some((f) => f.etapa === 'baixando' && !falhouAgora(f.nota, f.atualizadoEm))
}

export async function dispararNuvem(): Promise<string> {
  const token = process.env.GITHUB_TOKEN
  if (!token) return 'sem GITHUB_TOKEN na Vercel'
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/actions/workflows/nuvem.yml/dispatches`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'analogvice-painel' },
      body: JSON.stringify({ ref: 'main' }),
      signal: AbortSignal.timeout(8000),
    })
    if (r.status === 204) return 'disparado'
    const msg = `GitHub ${r.status}: ${(await r.text()).slice(0, 200)}`
    console.error('disparar nuvem', msg)
    return msg
  } catch (err) {
    console.error('disparar nuvem', err)
    return err instanceof Error ? err.message : String(err)
  }
}
