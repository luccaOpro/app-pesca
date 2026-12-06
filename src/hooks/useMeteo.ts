import { useEffect, useMemo, useState } from 'react'
import { dominantCuadrante, meanDegrees, type Cuadrante } from '../lib/wind'
import { detectarExtremos, proximosExtremos, type ExtremoMarea } from '../lib/tide'

export interface DatosViento { min: number; max: number; cuadrante: Cuadrante; direccion_grados: number }
export interface EstadoViento { data: DatosViento | null; loading: boolean; error: string | null }

export interface HoraViento {
  ts:       number   // timestamp ms
  hora:     string   // "HH:MM" (hora del lugar)
  speedKts: number
  dirDeg:   number   // dirección desde donde viene el viento
  rachaKts: number | null
}
export interface WindHourlyState { horas: HoraViento[]; loading: boolean; error: string | null }

export type TendenciaPresion = 'subiendo' | 'bajando' | 'estable' | null
export interface EstadoPresion { hPa: number | null; tendencia: TendenciaPresion; loading: boolean }

export interface DiaPronostico {
  fecha:      string   // "YYYY-MM-DD"
  diaSemana:  string   // "Lun", "Mar" …
  tempMax:    number
  tempMin:    number
  vientoKts:  number
  wmoCode:    number
  sunrise:    string | null  // "HH:MM"
  sunset:     string | null
  sunriseTs?: number
  sunsetTs?:  number
}
export interface PronosticoState { dias: DiaPronostico[]; loading: boolean; error: string | null }

export interface EstadoMarea {
  data: ExtremoMarea[] | null
  loading: boolean
  error: string | null
  /** true cuando la API respondió pero no hay datos de marea (ej. tierra adentro) */
  unsupported: boolean
}
export interface TideChartState { extremes: ExtremoMarea[]; loading: boolean; error: string | null }

/**
 * Una sola fuente para todo el clima y la marea.
 *
 * Antes la app hacía 6 pedidos distintos a Open-Meteo (4 de pronóstico y 2
 * marinos) con la misma información, interpretaba las horas locales como si
 * fueran del teléfono y no guardaba nada: sin señal en el agua la pantalla de
 * inicio quedaba vacía. Ahora:
 *  - 1 pedido de pronóstico + 1 marino,
 *  - horas convertidas con el huso del lugar consultado (utc_offset_seconds),
 *  - caché en el teléfono: si no hay conexión se muestran los últimos datos
 *    (hasta 3 días) y se avisa la hora de actualización,
 *  - refresco cada 30 min y al volver a la app.
 */

interface ForecastJSON {
  utc_offset_seconds?: number
  current?: { time?: string; pressure_msl?: number }
  hourly?: {
    time?: string[]
    wind_speed_10m?: (number | null)[]
    wind_direction_10m?: (number | null)[]
    wind_gusts_10m?: (number | null)[]
    pressure_msl?: (number | null)[]
  }
  daily?: {
    time?: string[]
    temperature_2m_max?: number[]
    temperature_2m_min?: number[]
    wind_speed_10m_max?: number[]
    weather_code?: number[]
    sunrise?: string[]
    sunset?: string[]
  }
}

interface MarineJSON {
  utc_offset_seconds?: number
  hourly?: { time?: string[]; sea_level_height_msl?: (number | null)[] }
}

interface Paquete {
  clave:     string
  ts:        number            // cuándo se descargó
  forecast:  ForecastJSON | null
  marine:    MarineJSON | null
  errorF?:   string
  errorM?:   string
}

const CACHE_MAX_MS = 3 * 24 * 3_600_000
const REFRESCO_MS  = 30 * 60_000

const claveDe = (lat: number, lon: number) => `${lat.toFixed(2)},${lon.toFixed(2)}`
const storageKey = (clave: string) => `pesca:meteo:v1:${clave}`

function leerCache(clave: string): Paquete | null {
  try {
    const raw = localStorage.getItem(storageKey(clave))
    if (!raw) return null
    const p = JSON.parse(raw) as Paquete
    return Date.now() - p.ts < CACHE_MAX_MS ? p : null
  } catch { return null }
}

function guardarCache(p: Paquete) {
  try {
    // Dejamos solo la última ubicación consultada + la actual para no llenar el almacenamiento
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i)
      if (k?.startsWith('pesca:meteo:v1:') && k !== storageKey(p.clave)) localStorage.removeItem(k)
    }
    localStorage.setItem(storageKey(p.clave), JSON.stringify(p))
  } catch { /* sin espacio */ }
}

/** "YYYY-MM-DDTHH:mm" en hora del lugar → timestamp UTC */
export const localATs = (iso: string, offsetS: number) => Date.parse(iso + 'Z') - offsetS * 1000

async function getJSON<T>(url: string, signal: AbortSignal): Promise<T> {
  const r = await fetch(url, { signal })
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return r.json() as Promise<T>
}

const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

export interface HoraSerie { ts: number; kts: number | null; hpa: number | null }

export interface EstadoMeteo {
  viento:     EstadoViento
  vientoHr:   WindHourlyState
  presion:    EstadoPresion
  pronostico: PronosticoState
  marea:      EstadoMarea
  tideChart:  TideChartState
  /** Serie horaria completa (viento en nudos y presión), para calcular el pique a futuro */
  serie:      HoraSerie[]
  /** Datos de la caché por falta de conexión */
  offline:    boolean
  actualizado: number | null
  recargar:   () => void
}

export function useMeteo(lat: number, lon: number, nowMs: number): EstadoMeteo {
  const clave = claveDe(lat, lon)
  const [paquete, setPaquete] = useState<Paquete | null>(null)
  const [intento, setIntento] = useState(0)
  const cache = useMemo(() => leerCache(clave), [clave])

  useEffect(() => {
    const ctrl = new AbortController()
    let timer: ReturnType<typeof setTimeout> | null = null
    let ultimo = 0

    async function cargar() {
      ultimo = Date.now()
      const fParams = new URLSearchParams({
        latitude: String(lat), longitude: String(lon),
        current: 'pressure_msl',
        hourly: 'wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl',
        daily: 'temperature_2m_max,temperature_2m_min,wind_speed_10m_max,weather_code,sunrise,sunset',
        wind_speed_unit: 'kn', timezone: 'auto', past_days: '1', forecast_days: '7',
      })
      const mParams = new URLSearchParams({
        latitude: String(lat), longitude: String(lon),
        hourly: 'sea_level_height_msl', timezone: 'auto', past_days: '1', forecast_days: '4',
      })
      const [f, m] = await Promise.allSettled([
        getJSON<ForecastJSON>(`https://api.open-meteo.com/v1/forecast?${fParams}`, ctrl.signal),
        getJSON<MarineJSON>(`https://marine-api.open-meteo.com/v1/marine?${mParams}`, ctrl.signal),
      ])
      if (ctrl.signal.aborted) return
      const previo = leerCache(clave)
      const nuevo: Paquete = {
        clave,
        ts: Date.now(),
        forecast: f.status === 'fulfilled' ? f.value : previo?.forecast ?? null,
        marine:   m.status === 'fulfilled' ? m.value : previo?.marine ?? null,
        errorF:   f.status === 'rejected' ? mensaje(f.reason) : undefined,
        errorM:   m.status === 'rejected' ? mensaje(m.reason) : undefined,
      }
      // Si falló todo, conservamos la fecha de la caché para mostrar "datos de las HH:MM"
      if (nuevo.errorF && nuevo.errorM && previo) nuevo.ts = previo.ts
      else guardarCache(nuevo)
      setPaquete(nuevo)
      programar()
    }

    function programar() {
      if (timer) clearTimeout(timer)
      timer = setTimeout(cargar, REFRESCO_MS)
    }

    function alVolver() {
      if (document.visibilityState === 'visible' && Date.now() - ultimo > 10 * 60_000) cargar()
    }

    cargar()
    document.addEventListener('visibilitychange', alVolver)
    window.addEventListener('online', cargar)
    return () => {
      ctrl.abort()
      if (timer) clearTimeout(timer)
      document.removeEventListener('visibilitychange', alVolver)
      window.removeEventListener('online', cargar)
    }
  }, [lat, lon, clave, intento])

  const actual  = paquete?.clave === clave ? paquete : null
  const datos   = actual ?? cache
  const cargando = !actual
  const offline = !!actual && !!actual.errorF && !!actual.errorM && !!cache

  return useMemo(() => {
    const f = datos?.forecast ?? null
    const m = datos?.marine ?? null
    const errF = actual?.errorF && !f ? actual.errorF : null
    const errM = actual?.errorM && !m ? actual.errorM : null
    const loadF = cargando && !f
    const loadM = cargando && !m

    // ── Serie horaria ───────────────────────────────
    const offF = f?.utc_offset_seconds ?? 0
    const horas = (f?.hourly?.time ?? []).map((t, i) => ({
      ts:   localATs(t, offF),
      hora: t.slice(11, 16),
      kts:  f!.hourly!.wind_speed_10m?.[i] ?? null,
      dir:  f!.hourly!.wind_direction_10m?.[i] ?? null,
      rach: f!.hourly!.wind_gusts_10m?.[i] ?? null,
      hpa:  f!.hourly!.pressure_msl?.[i] ?? null,
    }))
    let iAhora = -1
    for (let i = 0; i < horas.length; i++) { if (horas[i].ts <= nowMs) iAhora = i; else break }
    const proximas = horas.slice(Math.max(0, iAhora), Math.max(0, iAhora) + 12).filter(h => h.kts != null)

    // Viento (próximas 12 h, no el día entero que incluía horas ya pasadas)
    const viento: EstadoViento = proximas.length
      ? {
          data: {
            min: Math.round(Math.min(...proximas.map(h => h.kts!))),
            max: Math.round(Math.max(...proximas.map(h => h.kts!))),
            cuadrante: dominantCuadrante(proximas.map(h => h.dir ?? 0)),
            direccion_grados: Math.round(meanDegrees(proximas.map(h => h.dir ?? 0))),
          },
          loading: false, error: null,
        }
      : { data: null, loading: loadF, error: loadF ? null : errF ?? (f ? 'Sin datos de viento' : null) }

    const vientoHr: WindHourlyState = {
      horas: proximas.map<HoraViento>(h => ({ ts: h.ts, hora: h.hora, speedKts: Math.round(h.kts!), dirDeg: Math.round(h.dir ?? 0), rachaKts: h.rach != null ? Math.round(h.rach) : null })),
      loading: loadF, error: errF,
    }

    // Presión a nivel del mar (la de superficie depende de la altura del lugar)
    let hPa: number | null = null
    let tendencia: TendenciaPresion = null
    if (iAhora >= 0 && horas[iAhora].hpa != null) {
      hPa = Math.round(horas[iAhora].hpa! * 10) / 10
      const hace3 = horas.findIndex(h => h.ts >= horas[iAhora].ts - 3 * 3_600_000)
      const ref = hace3 >= 0 ? horas[hace3].hpa : null
      if (ref != null && hace3 !== iAhora) {
        const delta = hPa - ref
        tendencia = delta > 1.5 ? 'subiendo' : delta < -1.5 ? 'bajando' : 'estable'
      }
    }
    const presion: EstadoPresion = { hPa, tendencia, loading: loadF }

    // Pronóstico diario (desde hoy; past_days trae el día de ayer)
    const d = f?.daily
    const hoyLocal = new Date(nowMs + offF * 1000).toISOString().slice(0, 10)
    const dias: DiaPronostico[] = []
    ;(d?.time ?? []).forEach((fecha, i) => {
      if (fecha < hoyLocal || dias.length >= 6) return
      const sr = d!.sunrise?.[i], ss = d!.sunset?.[i]
      dias.push({
        fecha,
        diaSemana: DIAS[new Date(fecha + 'T12:00:00Z').getUTCDay()],
        tempMax:   Math.round(d!.temperature_2m_max?.[i] ?? 0),
        tempMin:   Math.round(d!.temperature_2m_min?.[i] ?? 0),
        vientoKts: Math.round(d!.wind_speed_10m_max?.[i] ?? 0),
        wmoCode:   d!.weather_code?.[i] ?? 0,
        sunrise:   sr ? sr.slice(11, 16) : null,
        sunset:    ss ? ss.slice(11, 16) : null,
        sunriseTs: sr ? localATs(sr, offF) : undefined,
        sunsetTs:  ss ? localATs(ss, offF) : undefined,
      })
    })
    const pronostico: PronosticoState = { dias, loading: loadF, error: dias.length ? null : errF }

    // Marea
    const tiempos = m?.hourly?.time ?? []
    const alturas = m?.hourly?.sea_level_height_msl ?? []
    const sinMarea = !!m && (!alturas.length || alturas.every(h => h == null))
    const extremos = m && !sinMarea ? detectarExtremos(tiempos, alturas, m.utc_offset_seconds ?? 0) : []
    const proxMarea = proximosExtremos(extremos, nowMs, 4)
    const marea: EstadoMarea = {
      data: proxMarea.length ? proxMarea : null,
      loading: loadM,
      error: errM,
      unsupported: !!m && (sinMarea || proxMarea.length === 0),
    }
    const tideChart: TideChartState = { extremes: extremos, loading: loadM, error: errM }

    const serie: HoraSerie[] = horas.map(h => ({ ts: h.ts, kts: h.kts, hpa: h.hpa }))

    return {
      viento, vientoHr, presion, pronostico, marea, tideChart, serie,
      offline,
      actualizado: datos?.ts ?? null,
      recargar: () => setIntento(i => i + 1),
    }
  }, [datos, actual, cargando, offline, nowMs])
}

function mensaje(e: unknown) {
  if (e instanceof DOMException && e.name === 'AbortError') return 'Cancelado'
  return e instanceof Error ? e.message : 'Sin conexión'
}
