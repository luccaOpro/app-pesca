import type { ExtremoMarea } from './tide'
import type { FaseLunar } from './moon'
import type { TendenciaPresion } from '../hooks/useMeteo'

export interface CondicionItem {
  icono: string
  label: string
  estado: 'bueno' | 'regular' | 'malo'
}

export interface FactorScore {
  icono:    string
  nombre:   string
  peso:     number   // 0–1 (e.g. 0.25)
  subScore: number   // 0–100
  puntos:   number   // Math.round(subScore * peso)
  detalle:  string
  estado:   'bueno' | 'regular' | 'malo'
}

export interface ResultadoCondiciones {
  score:       number
  etiqueta:    string
  color:       string
  factores:    FactorScore[]
  condiciones: CondicionItem[]
  explicacion: string
}

export interface VentanaPesca {
  periodo:      string
  inicio:       string
  fin:          string
  calidad:      'Excelente' | 'Muy buena' | 'Buena' | 'Regular'
  colorCalidad: string
}

export function scoreLuna(fase: FaseLunar): number {
  switch (fase) {
    case 'Luna nueva':        return 95
    case 'Creciente cóncava': return 90
    case 'Cuarto creciente':  return 85
    case 'Gibosa creciente':  return 65
    case 'Luna llena':        return 25
    case 'Gibosa menguante':  return 55
    case 'Cuarto menguante':  return 60
    case 'Menguante cóncava': return 50
  }
}

function scoreViento(maxKts: number): number {
  if (maxKts <= 5)  return 100
  if (maxKts <= 10) return 85
  if (maxKts <= 15) return 70
  if (maxKts <= 20) return 50
  if (maxKts <= 30) return 30
  return 10
}

/** Extremo de marea más cercano a `nowMs`, ya sea pasado o futuro. */
function extremoCercano(extremos: ExtremoMarea[], nowMs: number): ExtremoMarea | null {
  let mejor: ExtremoMarea | null = null
  for (const e of extremos) {
    if (!mejor || Math.abs(e.ts - nowMs) < Math.abs(mejor.ts - nowMs)) mejor = e
  }
  // Más de 7 h de distancia = no hay datos útiles alrededor de ahora
  return mejor && Math.abs(mejor.ts - nowMs) < 7 * 3_600_000 ? mejor : null
}

/**
 * La mejor pesca se da en la hora y media alrededor de cada cambio de marea
 * (antes y después). Antes solo se miraba el próximo extremo: un minuto antes
 * de la pleamar daba 100 y un minuto después daba 30.
 */
function scoreMarea(extremos: ExtremoMarea[], nowMs: number): number {
  if (!extremos.length) return 55
  const e = extremoCercano(extremos, nowMs)
  if (!e) return 45
  const horas = Math.abs(e.ts - nowMs) / 3_600_000
  if (horas <= 1)   return 100
  if (horas <= 2)   return 85
  if (horas <= 3)   return 65
  if (horas <= 4.5) return 45
  return 30
}

function scorePresion(hPa: number | null, tendencia: TendenciaPresion = null): number {
  if (hPa === null) return 65
  let s: number
  if (hPa >= 1010 && hPa <= 1025) s = 90
  else if (hPa > 1025) s = 70
  else if (hPa >= 1005) s = 72
  else s = 45
  // Presión que baja de a poco (antes de un frente) activa el pique;
  // la que sube rápido después de un frente lo apaga.
  if (tendencia === 'bajando')  s += 5
  if (tendencia === 'subiendo') s -= 12
  if (tendencia === 'estable')  s += 5
  return Math.max(0, Math.min(100, s))
}

function detalleMarea(extremos: ExtremoMarea[], nowMs: number): string {
  const e = extremoCercano(extremos, nowMs)
  if (!e) return 'Sin datos'
  const diffMs = Math.abs(e.ts - nowMs)
  const tot = Math.round(diffMs / 60_000)
  const h = Math.floor(tot / 60)
  const m = tot % 60
  const tipo = e.tipo === 'Pleamar' ? 'pleamar' : 'bajamar'
  if (diffMs < 5 * 60_000) return `${tipo} ahora`
  const t = h > 0 ? `${h}h ${m}m` : `${m}m`
  return e.ts > nowMs ? `${tipo} en ${t}` : `${tipo} hace ${t}`
}

function estadoFrom(score: number, umbralBueno: number, umbralRegular: number): 'bueno' | 'regular' | 'malo' {
  return score >= umbralBueno ? 'bueno' : score >= umbralRegular ? 'regular' : 'malo'
}

export function calcularCondiciones(p: {
  fase:       FaseLunar
  maxKts:     number | null
  extremos:   ExtremoMarea[]
  presionHPa: number | null
  tendencia?: TendenciaPresion
  nowMs:      number
}): ResultadoCondiciones {
  const sLuna    = scoreLuna(p.fase)
  const sViento  = p.maxKts !== null ? scoreViento(p.maxKts) : 65
  const sMarea   = scoreMarea(p.extremos, p.nowMs)
  const sPresion = scorePresion(p.presionHPa, p.tendencia ?? null)

  const score = Math.round(sLuna * 0.25 + sViento * 0.30 + sMarea * 0.25 + sPresion * 0.20)

  let etiqueta: string, color: string
  if (score >= 85)      { etiqueta = 'EXCELENTES'; color = '#00D1BD' }
  else if (score >= 70) { etiqueta = 'MUY BUENAS'; color = '#4ADE80' }
  else if (score >= 55) { etiqueta = 'BUENAS';     color = '#86EFAC' }
  else if (score >= 40) { etiqueta = 'REGULARES';  color = '#FBBF24' }
  else                  { etiqueta = 'DIFÍCILES';  color = '#F87171' }

  const factores: FactorScore[] = [
    {
      icono:    '🌙',
      nombre:   'Luna',
      peso:     0.25,
      subScore: sLuna,
      puntos:   Math.round(sLuna * 0.25),
      detalle:  p.fase,
      estado:   estadoFrom(sLuna, 80, 55),
    },
    {
      icono:    '💨',
      nombre:   'Viento',
      peso:     0.30,
      subScore: sViento,
      puntos:   Math.round(sViento * 0.30),
      detalle:  p.maxKts !== null ? `${Math.round(p.maxKts * 1.852)} km/h máx` : 'Sin datos',
      estado:   estadoFrom(sViento, 80, 50),
    },
    {
      icono:    '🌊',
      nombre:   'Marea',
      peso:     0.25,
      subScore: sMarea,
      puntos:   Math.round(sMarea * 0.25),
      detalle:  detalleMarea(p.extremos, p.nowMs),
      estado:   estadoFrom(sMarea, 80, 50),
    },
    {
      icono:    '⏱',
      nombre:   'Presión',
      peso:     0.20,
      subScore: sPresion,
      puntos:   Math.round(sPresion * 0.20),
      detalle:  p.presionHPa !== null
        ? `${Math.round(p.presionHPa)} hPa${p.tendencia ? ` · ${p.tendencia}` : ''}`
        : 'Sin datos',
      estado:   estadoFrom(sPresion, 75, 50),
    },
  ]

  const condiciones: CondicionItem[] = [
    {
      icono:  '⏱',
      label:  p.presionHPa !== null
        ? (sPresion >= 75 ? 'Presión estable' : 'Presión inestable')
        : 'Presión sin datos',
      estado: estadoFrom(sPresion, 75, 50),
    },
    {
      icono:  '💨',
      label:  sViento >= 80 ? 'Viento favorable'
            : sViento >= 50 ? 'Viento moderado'
            : 'Viento fuerte',
      estado: estadoFrom(sViento, 80, 50),
    },
    {
      icono:  '🌊',
      label:  sMarea >= 80 ? 'Cerca del cambio de marea'
            : sMarea >= 50 ? 'Marea en movimiento'
            : 'Lejos del cambio de marea',
      estado: estadoFrom(sMarea, 80, 50),
    },
  ]

  const buenas = condiciones.filter(c => c.estado === 'bueno').map(c => c.label.toLowerCase())
  const explicacion =
    buenas.length >= 2 ? 'Condiciones ideales para pescar hoy.'
    : buenas.length === 1
      ? `${buenas[0].charAt(0).toUpperCase() + buenas[0].slice(1)} favorece la actividad.`
    : 'Condiciones desafiantes hoy.'

  return { score, etiqueta, color, factores, condiciones, explicacion }
}

function fmtHora(ts: number) {
  return new Date(ts).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })
}

const DIAS_SEMANA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

/** "Hoy · tarde", "Mañana · madrugada", "Jueves · noche"… */
function periodoDelDia(ts: number, nowMs: number) {
  const d = new Date(ts)
  const h = d.getHours()
  const franja = h < 5 ? 'madrugada' : h < 12 ? 'mañana' : h < 19 ? 'tarde' : 'noche'
  const inicioHoy = new Date(nowMs); inicioHoy.setHours(0, 0, 0, 0)
  const dias = Math.floor((d.getTime() - inicioHoy.getTime()) / 86_400_000)
  const dia = dias <= 0 ? 'Hoy' : dias === 1 ? 'Mañana' : DIAS_SEMANA[d.getDay()].replace(/^./, c => c.toUpperCase())
  return `${dia} · ${franja}`
}

export function calcularVentanas(
  extremos: ExtremoMarea[],
  nowMs: number,
  fase: FaseLunar,
): VentanaPesca[] {
  const sL = scoreLuna(fase)
  // Ventanas que todavía no terminaron (incluye la que está en curso)
  const proximos = [...extremos]
    .sort((a, b) => a.ts - b.ts)
    .filter(e => e.ts + 90 * 60 * 1000 > nowMs)

  return proximos.slice(0, 2).map(e => {
    const h = new Date(e.ts).getHours()
    const esDawnDusk = (h >= 5 && h <= 9) || (h >= 17 && h <= 21)
    const pts = Math.round(sL * 0.45 + (esDawnDusk ? 45 : 20))

    let calidad: VentanaPesca['calidad'], colorCalidad: string
    if (pts >= 75)      { calidad = 'Excelente'; colorCalidad = '#00D1BD' }
    else if (pts >= 62) { calidad = 'Muy buena'; colorCalidad = '#4ADE80' }
    else if (pts >= 48) { calidad = 'Buena';     colorCalidad = '#FBBF24' }
    else                { calidad = 'Regular';   colorCalidad = '#94A3B8' }

    return {
      periodo:      periodoDelDia(e.ts, nowMs),
      inicio:       fmtHora(e.ts - 90 * 60 * 1000),
      fin:          fmtHora(e.ts + 90 * 60 * 1000),
      calidad,
      colorCalidad,
    }
  })
}
