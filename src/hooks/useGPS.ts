import { useCallback, useEffect, useState } from 'react'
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
  /** Vuelve a pedir permiso / reinicia el seguimiento */
  reintentar: () => void
}

const MS_IN_KTS = 1.94384 // 1 m/s = 1.94384 knots

function aPosicion(c: GeolocationCoordinates | { latitude: number; longitude: number; speed?: number | null; accuracy: number; heading?: number | null }, ts: number): PosicionGPS {
  const heading = c.heading
  return {
    lat: c.latitude,
    lon: c.longitude,
    velocidad_kts: Math.max(0, (c.speed ?? 0) * MS_IN_KTS),
    precision_m: c.accuracy,
    // Algunos equipos devuelven NaN o -1 cuando están quietos
    heading: heading != null && Number.isFinite(heading) && heading >= 0 ? heading : null,
    ts,
  }
}

export function useGPS(activo: boolean): Omit<EstadoGPS, 'reintentar'> & { reintentar: () => void } {
  const [estado, setEstado] = useState<Omit<EstadoGPS, 'reintentar'>>({
    posicion: null,
    error: null,
    permiso: 'desconocido',
  })
  const [intento, setIntento] = useState(0)
  const reintentar = useCallback(() => {
    setEstado(e => ({ ...e, error: null }))
    setIntento(i => i + 1)
  }, [])

  useEffect(() => {
    if (!activo) return

    let cancelled = false
    let limpiar: (() => void) | null = null

    async function iniciarWatch() {
      try {
        if (Capacitor.isNativePlatform()) {
          let perm = await Geolocation.checkPermissions()
          if (perm.location !== 'granted') perm = await Geolocation.requestPermissions()
          if (perm.location !== 'granted') {
            if (!cancelled) setEstado(e => ({ ...e, permiso: 'denegado', error: 'Permiso de ubicación denegado.' }))
            return
          }
          if (cancelled) return
          setEstado(e => ({ ...e, permiso: 'concedido' }))

          const id = await Geolocation.watchPosition(
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 3000 },
            (pos, err) => {
              if (cancelled) return
              if (err || !pos) {
                setEstado(e => ({ ...e, error: err?.message ?? 'Error GPS' }))
                return
              }
              setEstado(e => ({ ...e, error: null, posicion: aPosicion(pos.coords, pos.timestamp) }))
            },
          )
          // Si el componente se desmontó mientras esperábamos, cortar el watch
          // enseguida (antes quedaba un GPS "huérfano" consumiendo batería).
          limpiar = () => { Geolocation.clearWatch({ id }) }
          if (cancelled) limpiar()
        } else {
          if (!navigator.geolocation) {
            if (!cancelled) setEstado(e => ({ ...e, error: 'GPS no disponible en este navegador.' }))
            return
          }
          const id = navigator.geolocation.watchPosition(
            pos => {
              if (cancelled) return
              setEstado(e => ({ ...e, error: null, permiso: 'concedido', posicion: aPosicion(pos.coords, pos.timestamp) }))
            },
            err => {
              if (cancelled) return
              const denegado = err.code === err.PERMISSION_DENIED
              setEstado(e => ({ ...e, error: denegado ? 'Permiso de ubicación denegado.' : err.message, permiso: denegado ? 'denegado' : e.permiso }))
            },
            { enableHighAccuracy: true, maximumAge: 3000 },
          )
          limpiar = () => navigator.geolocation.clearWatch(id)
        }
      } catch (e) {
        if (!cancelled) setEstado(s => ({ ...s, error: e instanceof Error ? e.message : 'Error GPS' }))
      }
    }

    iniciarWatch()

    return () => {
      cancelled = true
      limpiar?.()
    }
  }, [activo, intento])

  return { ...estado, reintentar }
}
