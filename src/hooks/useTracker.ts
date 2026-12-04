import { useCallback, useEffect, useState } from 'react'
import { haversineNm, type PuntoGPS } from '../lib/tracks'
import type { PosicionGPS } from './useGPS'

/**
 * Grabación de una salida. El estado se guarda en localStorage a cada punto,
 * así la grabación sobrevive a un cambio de pestaña, a que Android cierre la
 * app en segundo plano o a un reinicio: al volver se retoma sola.
 */

export interface SesionGrabacion {
  inicio: number
  puntos: PuntoGPS[]
  distancia_nm: number
}

const CLAVE = 'pesca:grabacion-activa'

/** Peor precisión aceptada para sumar un punto al recorrido */
const PRECISION_MAX_M = 40
/** Velocidad imposible para una embarcación de pesca (salto de GPS) */
const VELOCIDAD_MAX_KTS = 60

function leerSesion(): SesionGrabacion | null {
  try {
    const raw = localStorage.getItem(CLAVE)
    if (!raw) return null
    const s = JSON.parse(raw) as SesionGrabacion
    return typeof s?.inicio === 'number' && Array.isArray(s.puntos) ? s : null
  } catch { return null }
}

/** ¿Quedó una grabación en curso (p. ej. Android cerró la app)? */
export function hayGrabacionActiva(): boolean {
  return leerSesion() != null
}

/** Agrega un punto si es confiable y suficientemente distinto del anterior. Pura. */
export function agregarPunto(s: SesionGrabacion, pos: PosicionGPS): SesionGrabacion {
  if (pos.precision_m > PRECISION_MAX_M) return s
  const punto: PuntoGPS = { lat: pos.lat, lon: pos.lon, ts: pos.ts, velocidad_kts: pos.velocidad_kts }
  const ultimo = s.puntos[s.puntos.length - 1]
  if (!ultimo) return { ...s, puntos: [punto] }
  const nm = haversineNm(ultimo.lat, ultimo.lon, pos.lat, pos.lon)
  const metros = nm * 1852
  // Ruido: menos de 5 m o dentro del margen de error del GPS
  if (metros < Math.max(5, pos.precision_m * 0.5)) return s
  const horas = (pos.ts - ultimo.ts) / 3_600_000
  if (horas > 0 && nm / horas > VELOCIDAD_MAX_KTS) return s
  return { ...s, puntos: [...s.puntos, punto], distancia_nm: s.distancia_nm + nm }
}

export interface EstadoTracker {
  activo: boolean
  puntos: PuntoGPS[]
  distancia_nm: number
  duracion_s: number
  iniciar: () => void
  /** Termina la grabación y devuelve lo grabado */
  detener: () => SesionGrabacion | null
}

export function useTracker(posicion: PosicionGPS | null): EstadoTracker {
  const [sesion, setSesion] = useState<SesionGrabacion | null>(leerSesion)
  const [ahora, setAhora]   = useState(() => Date.now())
  const [ultimaPos, setUltimaPos] = useState<PosicionGPS | null>(posicion)

  // Sumar la nueva posición (ajuste de estado durante el render: patrón
  // recomendado por React en vez de un efecto con setState).
  if (posicion !== ultimaPos) {
    setUltimaPos(posicion)
    if (sesion && posicion) {
      const nueva = agregarPunto(sesion, posicion)
      if (nueva !== sesion) setSesion(nueva)
    }
  }

  const activo = sesion != null

  // Reloj de la duración
  useEffect(() => {
    if (!activo) return
    const i = setInterval(() => setAhora(Date.now()), 1000)
    return () => clearInterval(i)
  }, [activo])

  // Persistir
  useEffect(() => {
    try {
      if (sesion) localStorage.setItem(CLAVE, JSON.stringify(sesion))
      else localStorage.removeItem(CLAVE)
    } catch { /* cuota llena: la grabación sigue en memoria */ }
  }, [sesion])

  const iniciar = useCallback(() => {
    const t = Date.now()
    setAhora(t)
    setSesion({ inicio: t, puntos: [], distancia_nm: 0 })
  }, [])

  const detener = useCallback(() => {
    const s = sesion
    setSesion(null)
    return s
  }, [sesion])

  return {
    activo,
    puntos:       sesion?.puntos ?? [],
    distancia_nm: sesion?.distancia_nm ?? 0,
    duracion_s:   sesion ? Math.max(0, Math.floor((ahora - sesion.inicio) / 1000)) : 0,
    iniciar,
    detener,
  }
}
