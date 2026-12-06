import { calcularCondiciones } from './pesca'
import { calcularLuna } from './moon'
import type { ExtremoMarea } from './tide'
import type { HoraSerie, TendenciaPresion } from '../hooks/useMeteo'

export interface PuntajeHora { ts: number; score: number }

const HORA = 3_600_000

/**
 * Puntaje de pique de cada hora desde ahora hasta donde alcanza el pronóstico.
 * Lo usan el ícono de la app (agenda de niveles) y la carta del inicio
 * (mejor hora del día).
 */
export function puntajesPorHora(serie: HoraSerie[], extremos: ExtremoMarea[], nowMs: number, horas = 96): PuntajeHora[] {
  if (!serie.length) return []
  // Lagunas y ríos sin marea: el puntaje se calcula igual, sin cortar por la marea
  const ultimoExtremo = extremos.length >= 2 ? Math.max(...extremos.map(e => e.ts)) : Infinity
  const lista: PuntajeHora[] = []
  const inicio = Math.floor(nowMs / HORA) * HORA
  for (let i = 0; i < serie.length; i++) {
    const h = serie[i]
    if (h.ts < inicio || h.ts > inicio + horas * HORA) continue
    // Sin marea conocida para después de esta hora el puntaje no sirve
    if (h.ts > ultimoExtremo) break
    // Igual que en inicio: viento máximo de las próximas 12 h
    const prox = serie.slice(i, i + 12).map(x => x.kts).filter((k): k is number => k != null)
    if (prox.length < 6) break
    const maxKts = Math.max(...prox)
    let tendencia: TendenciaPresion = null
    const ref = serie.find(x => x.ts >= h.ts - 3 * HORA)
    if (h.hpa != null && ref?.hpa != null && ref !== h) {
      const delta = h.hpa - ref.hpa
      tendencia = delta > 1.5 ? 'subiendo' : delta < -1.5 ? 'bajando' : 'estable'
    }
    const { score } = calcularCondiciones({
      fase: calcularLuna(new Date(h.ts)).fase,
      maxKts,
      extremos,
      presionHPa: h.hpa,
      tendencia,
      nowMs: h.ts,
    })
    lista.push({ ts: h.ts, score })
  }
  return lista
}

/** La hora con mejor pique de lo que queda del día (hora del teléfono). */
export function mejorHoraDeHoy(puntajes: PuntajeHora[], nowMs: number): PuntajeHora | null {
  const finDia = new Date(nowMs); finDia.setHours(24, 0, 0, 0)
  const desde = Math.floor(nowMs / HORA) * HORA
  let mejor: PuntajeHora | null = null
  for (const p of puntajes) {
    if (p.ts < desde || p.ts >= finDia.getTime()) continue
    if (!mejor || p.score > mejor.score) mejor = p
  }
  return mejor
}
