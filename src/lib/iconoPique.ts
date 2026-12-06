import { Capacitor, registerPlugin } from '@capacitor/core'
import { puntajesPorHora } from './puntajes'
import type { ExtremoMarea } from './tide'
import type { HoraSerie } from '../hooks/useMeteo'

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

/** Nivel de pique (1 a 5) de cada hora desde ahora hasta donde alcanza el pronóstico. */
export function calcularAgenda(serie: HoraSerie[], extremos: ExtremoMarea[], nowMs: number, horas = 96): HoraIcono[] {
  return puntajesPorHora(serie, extremos, nowMs, horas).map(p => ({ ts: p.ts, nivel: nivelDeScore(p.score) }))
}

/** Manda la agenda a Android (no hace nada en el navegador). */
export function programarIcono(agenda: HoraIcono[], activo: boolean, estilo: EstiloIcono) {
  if (!Capacitor.isNativePlatform()) return
  // El nombre del estilo en Android va con mayúscula (IconoCorcho3, IconoLuna5…)
  const nativo = estilo.charAt(0).toUpperCase() + estilo.slice(1)
  IconoPique.programar({ agenda, activo, estilo: nativo }).catch(() => { /* versión sin soporte nativo */ })
}
