import { useCallback, useEffect, useRef, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { Geolocation } from '@capacitor/geolocation'

export interface PosicionGPS {
  lat: number
  lon: number
  velocidad_kts: number
  precision_m: number
  heading: number | null
  ts: number
}

export interface EstadoGPS {
  posicion: PosicionGPS | null
  error: string | null
  permiso: 'desconocido' | 'concedido' | 'denegado'
  /** Re-pide el permiso (sólo nativo). Si el usuario lo bloqueó con "no preguntar más", devuelve denegado sin prompt. */
  solicitarPermiso: () => Promise<void>
  /** Trigger interno para reintentar el watch tras pedir permiso. */
  reintentos: number
}

const MS_IN_KTS = 1.94384 // 1 m/s = 1.94384 knots

export function useGPS(activo: boolean): EstadoGPS {
  const [permiso,    setPermiso]    = useState<EstadoGPS['permiso']>('desconocido')
  const [posicion,   setPosicion]   = useState<PosicionGPS | null>(null)
  const [error,      setError]      = useState<string | null>(null)
  const [reintentos, setReintentos] = useState(0)
  const watchIdRef = useRef<string | null>(null)

  const solicitarPermiso = useCallback(async () => {
    if (!Capacitor.isNativePlatform()) return
    try {
      const perm = await Geolocation.requestPermissions()
      if (perm.location === 'granted') {
        setPermiso('concedido')
        setError(null)
        setReintentos(r => r + 1)   // dispara re-watch
      } else {
        setPermiso('denegado')
        setError('Permiso bloqueado. Activalo en Ajustes de Android → Apps → Tormenta de Facha.')
      }
    } catch {
      setError('No se pudo solicitar el permiso.')
    }
  }, [])

  useEffect(() => {
    if (!activo) return

    let cancelled = false

    async function iniciarWatch() {
      // En Capacitor nativo pedimos permiso explícito
      if (Capacitor.isNativePlatform()) {
        const perm = await Geolocation.requestPermissions()
        if (perm.location !== 'granted') {
          if (!cancelled) {
            setPermiso('denegado')
            setError('Permiso de ubicación denegado.')
          }
          return
        }
      }

      if (!cancelled) setPermiso('concedido')

      if (Capacitor.isNativePlatform()) {
        // Capacitor Geolocation watch
        const id = await Geolocation.watchPosition(
          { enableHighAccuracy: true, timeout: 10000 },
          (pos, err) => {
            if (cancelled) return
            if (err || !pos) {
              setError(err?.message ?? 'Error GPS')
              return
            }
            setError(null)
            setPosicion({
              lat: pos.coords.latitude,
              lon: pos.coords.longitude,
              velocidad_kts: (pos.coords.speed ?? 0) * MS_IN_KTS,
              precision_m: pos.coords.accuracy,
              heading: pos.coords.heading ?? null,
              ts: pos.timestamp,
            })
          },
        )
        watchIdRef.current = id
      } else {
        // Fallback web — navigator.geolocation para desarrollo en desktop
        if (!navigator.geolocation) {
          if (!cancelled) setError('GPS no disponible en este navegador.')
          return
        }
        const id = navigator.geolocation.watchPosition(
          pos => {
            if (cancelled) return
            setError(null)
            setPosicion({
              lat: pos.coords.latitude,
              lon: pos.coords.longitude,
              velocidad_kts: (pos.coords.speed ?? 0) * MS_IN_KTS,
              precision_m: pos.coords.accuracy,
              heading: pos.coords.heading ?? null,
              ts: pos.timestamp,
            })
          },
          err => {
            if (!cancelled) setError(err.message)
          },
          { enableHighAccuracy: true },
        )
        // Guardamos como string para unificar la interfaz
        watchIdRef.current = String(id)
      }
    }

    iniciarWatch()

    return () => {
      cancelled = true
      if (watchIdRef.current != null) {
        if (Capacitor.isNativePlatform()) {
          Geolocation.clearWatch({ id: watchIdRef.current })
        } else {
          navigator.geolocation.clearWatch(Number(watchIdRef.current))
        }
        watchIdRef.current = null
      }
    }
  }, [activo, reintentos])

  return { posicion, error, permiso, solicitarPermiso, reintentos }
}
