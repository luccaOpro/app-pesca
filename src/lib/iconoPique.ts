import { Capacitor, registerPlugin } from '@capacitor/core'
import { calcularCondiciones } from './pesca'
import { calcularLuna } from './moon'
import type { ExtremoMarea } from './tide'
import type { HoraSerie, TendenciaPresion } from '../hooks/useMeteo'

/**
 * Ícono que muestra el pique.
 *
 * La app calcula el puntaje de pique de cada hora de los próximos días con el
 * pronóstico que ya tiene y se lo pasa a Android. Android cambia el ícono por
 * su cuenta cada media hora (aunque la app esté cerrada), sin internet: solo
 * mira la hora en esa agenda. Si la agenda se termina porque no se abrió la
 * app en días, vuelve al ícono de la marca.
 */

export interface HoraIcono { ts: number; nivel: 1 | 2 | 3 | 4 | 5 }

export type EstiloIcono = 'corcho' | 'salto' | 'luna' | 'plomada'

export const ESTILOS_ICONO: Array<{ id: EstiloIcono; nombre: string; idea: string }> = [
  { id: 'corcho',  nombre: 'Corcho',           idea: 'El flotador se hunde' },
  { id: 'salto',   nombre: 'Salto del dorado', idea: 'El dorado salta más alto' },
  { id: 'luna',    nombre: 'Luna',             idea: 'La luna brilla más' },
  { id: 'plomada', nombre: 'Plomada',          idea: 'Se acercan los peces' },
]

interface IconoPiquePlugin {
  programar(o: { agenda: HoraIcono[]; activo: boolean; estilo: string }): Promise<void>
}

const IconoPique = registerPlugin<IconoPiquePlugin>('IconoPique')

export const CLAVE_ICONO = 'pesca:icono-dinamico'
export const CLAVE_ESTILO = 'pesca:icono-estilo'

export function estiloIcono(): EstiloIcono {
  try {
    const v = localStorage.getItem(CLAVE_ESTILO)
    return ESTILOS_ICONO.some(e => e.id === v) ? v as EstiloIcono : 'corcho'
  } catch { return 'corcho' }
}

/** Vista previa del ícono (generada por scripts/generar-iconos.mjs) */
export const previaIcono = (estilo: EstiloIcono, nivel: number) => `/iconos/${estilo}-${nivel}.webp`

export function iconoDinamicoActivo(): boolean {
  try { return localStorage.getItem(CLAVE_ICONO) !== '0' } catch { return true }
}

export function nivelDeScore(score: number): HoraIcono['nivel'] {
  return score >= 85 ? 5 : score >= 70 ? 4 : score >= 55 ? 3 : score >= 40 ? 2 : 1
}

const HORA = 3_600_000

/** Puntaje de pique de cada hora desde ahora hasta donde alcanza el pronóstico. */
export function calcularAgenda(serie: HoraSerie[], extremos: ExtremoMarea[], nowMs: number, horas = 96): HoraIcono[] {
  if (!serie.length) return []
  // Lagunas y ríos sin marea: el puntaje se calcula igual, sin cortar por la marea
  const ultimoExtremo = extremos.length >= 2 ? Math.max(...extremos.map(e => e.ts)) : Infinity
  const agenda: HoraIcono[] = []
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
    agenda.push({ ts: h.ts, nivel: nivelDeScore(score) })
  }
  return agenda
}

/** Manda la agenda a Android (no hace nada en el navegador). */
export function programarIcono(agenda: HoraIcono[], activo: boolean, estilo: EstiloIcono) {
  if (!Capacitor.isNativePlatform()) return
  // El nombre del estilo en Android va con mayúscula (IconoCorcho3, IconoLuna5…)
  const nativo = estilo.charAt(0).toUpperCase() + estilo.slice(1)
  IconoPique.programar({ agenda, activo, estilo: nativo }).catch(() => { /* versión sin soporte nativo */ })
}
