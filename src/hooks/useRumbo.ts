import { useEffect, useRef, useState } from 'react'

/**
 * Rumbo del teléfono con la brújula (magnetómetro), en grados: 0 = norte, 90 = este.
 *
 * Es hacia dónde mira la persona: con el teléfono acostado, hacia donde apunta
 * la parte de arriba; con el teléfono parado, hacia donde apunta la cámara.
 *
 * `acumulado` no se corta en 360 (pasa de 359 a 361) para que la rosa gire por
 * el camino corto. Devuelve null mientras no hay lectura o si el teléfono no
 * tiene brújula. Solo escucha el sensor mientras `activo` y la app se ve.
 */
export interface Rumbo { grados: number; acumulado: number }

type EventoOrientacion = DeviceOrientationEvent & { webkitCompassHeading?: number }

const RAD = Math.PI / 180

/** Rumbo hacia donde apunta la cámara (teléfono parado). Fórmula de la especificación W3C. */
function rumboCamara(alpha: number, beta: number, gamma: number): number {
  const x = beta * RAD, y = gamma * RAD, z = alpha * RAD
  const cY = Math.cos(y), cZ = Math.cos(z)
  const sX = Math.sin(x), sY = Math.sin(y), sZ = Math.sin(z)
  const vx = -cZ * sY - sZ * sX * cY
  const vy = -sZ * sY + cZ * sX * cY
  let r = Math.atan(vx / vy)
  if (vy < 0) r += Math.PI
  else if (vx < 0) r += 2 * Math.PI
  return r / RAD
}

function leerRumbo(e: EventoOrientacion): number | null {
  if (typeof e.webkitCompassHeading === 'number') return e.webkitCompassHeading
  if (!e.absolute || e.alpha == null) return null
  const beta = e.beta ?? 0, gamma = e.gamma ?? 0
  // Acostado (o casi): manda la parte de arriba del teléfono
  let r = Math.abs(beta) < 35 && Math.abs(gamma) < 35 ? 360 - e.alpha : rumboCamara(e.alpha, beta, gamma)
  // Pantalla girada (apaisada)
  r += screen.orientation?.angle ?? 0
  return ((r % 360) + 360) % 360
}

export function useRumbo(activo: boolean): Rumbo | null {
  const [rumbo, setRumbo] = useState<Rumbo | null>(null)
  const suave = useRef<number | null>(null)
  const [visible, setVisible] = useState(() => document.visibilityState === 'visible')

  useEffect(() => {
    const f = () => setVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', f)
    return () => document.removeEventListener('visibilitychange', f)
  }, [])

  useEffect(() => {
    if (!activo || !visible) { suave.current = null; return }
    let cuadro = 0
    let pendiente: number | null = null

    const aplicar = () => {
      cuadro = 0
      if (pendiente == null) return
      const nuevo = pendiente
      pendiente = null
      const prev = suave.current
      if (prev == null) { suave.current = nuevo }
      else {
        // Filtro suave por el camino corto (evita saltos y temblequeo)
        const delta = ((nuevo - prev) % 360 + 540) % 360 - 180
        if (Math.abs(delta) < 0.4) return
        suave.current = prev + delta * 0.25
      }
      const acumulado = suave.current
      setRumbo({ acumulado, grados: ((acumulado % 360) + 360) % 360 })
    }

    const escuchar = (e: Event) => {
      const r = leerRumbo(e as EventoOrientacion)
      if (r == null || Number.isNaN(r)) return
      pendiente = r
      if (!cuadro) cuadro = requestAnimationFrame(aplicar)
    }

    // Android: 'deviceorientationabsolute' da el norte real; 'deviceorientation'
    // queda de respaldo (en algunos equipos también es absoluto).
    const tieneAbsoluto = 'ondeviceorientationabsolute' in window
    const evento = tieneAbsoluto ? 'deviceorientationabsolute' : 'deviceorientation'
    window.addEventListener(evento, escuchar)
    return () => {
      window.removeEventListener(evento, escuchar)
      if (cuadro) cancelAnimationFrame(cuadro)
    }
  }, [activo, visible])

  return activo && visible ? rumbo : null
}
