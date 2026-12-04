export type TipoMarea = 'Pleamar' | 'Bajamar'

export interface ExtremoMarea {
  /** Hora local del puerto, formato "HH:MM" */
  hora: string
  /** Día del mes en zona del puerto, para distinguir hoy/mañana */
  dia: number
  tipo: TipoMarea
  /** Altura en metros sobre el nivel medio del mar */
  altura_m: number
  /** Timestamp UTC en ms — usado para filtrar "a partir de ahora" */
  ts: number
}

/**
 * Detecta extremos locales en una serie horaria de altura del mar.
 *
 * Open-Meteo devuelve `sea_level_height_msl` con muestreo horario; las mareas
 * tienen período ~12.4 h, así que un máximo/mínimo local en 3 puntos consecutivos
 * es un buen proxy para pleamar/bajamar (con error ≤ 30 min).
 */
export function detectarExtremos(
  times: string[],
  alturas: (number | null)[],
  utcOffsetSeconds: number,
): ExtremoMarea[] {
  // Normalizar al mínimo del período para que las alturas siempre sean ≥ 0.
  const vals = alturas.filter((x): x is number => x != null)
  const base = vals.length ? Math.min(...vals) : 0

  const out: ExtremoMarea[] = []
  let i = 1
  while (i < alturas.length - 1) {
    const prev = alturas[i - 1]
    const cur  = alturas[i]
    if (prev == null || cur == null) { i++; continue }
    // Meseta: valores iguales consecutivos (datos redondeados al cm).
    // Antes se perdía el extremo si la cima duraba 2 horas.
    let j = i
    while (j + 1 < alturas.length && alturas[j + 1] === cur) j++
    const next = alturas[j + 1]
    if (next == null) { i = j + 1; continue }

    let tipo: TipoMarea | null = null
    if (cur > prev && cur > next) tipo = 'Pleamar'
    else if (cur < prev && cur < next) tipo = 'Bajamar'
    if (!tipo) { i = j + 1; continue }

    // Hora del extremo: centro de la meseta, o interpolación parabólica
    // entre las 3 lecturas horarias (precisión de minutos, no de 1 hora).
    let desfaseH = (j - i) / 2
    let altura = cur
    if (j === i) {
      const den = prev - 2 * cur + next
      if (den !== 0) {
        const d = Math.max(-0.5, Math.min(0.5, 0.5 * (prev - next) / den))
        desfaseH = d
        altura = cur - 0.25 * (prev - next) * d
      }
    }
    const tsHora = Date.parse(times[i] + 'Z') - utcOffsetSeconds * 1000
    const ts = Math.round(tsHora + desfaseH * 3_600_000)
    // Hora y día "del lugar" a partir del timestamp corregido
    const local = new Date(ts + utcOffsetSeconds * 1000).toISOString()

    out.push({
      hora: local.slice(11, 16),
      dia: Number(local.slice(8, 10)),
      tipo,
      altura_m: altura - base,
      ts,
    })
    i = j + 1
  }
  return out
}

/** Devuelve los próximos `n` extremos a partir de `nowMs` (UTC ms). */
export function proximosExtremos(
  extremos: ExtremoMarea[],
  nowMs: number,
  n: number,
): ExtremoMarea[] {
  return extremos.filter(e => e.ts >= nowMs).slice(0, n)
}
