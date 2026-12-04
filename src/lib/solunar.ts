/**
 * Períodos solunares (teoría de John Alden Knight).
 *
 *   - 2 mayores (~2 h): luna en su cénit (sobre nosotros) y en su nadir (debajo)
 *   - 2 menores (~1 h): salida y puesta de la luna
 *
 * Antes se aproximaban desde la edad de la luna y el mediodía solar, con la
 * salida/puesta "a 6 h del tránsito": errores de 1–3 h según la época del año.
 * Ahora se calcula la posición real de la luna para la latitud/longitud del
 * lugar (algoritmo de baja precisión de Meeus, el mismo que usa SunCalc;
 * error de pocos minutos).
 */

export type TipoSolunar = 'mayor' | 'menor'

export interface PeriodoSolunar {
  tipo:    TipoSolunar
  inicio:  number   // timestamp ms
  fin:     number   // timestamp ms
  label:   string   // "Mayor" / "Menor"
  detalle: string   // "Luna arriba" / "Luna abajo" / "Sale la luna" / "Se pone la luna"
  centro:  number
}

const RAD = Math.PI / 180
const DIA_MS = 86_400_000
const J1970 = 2440588
const J2000 = 2451545
const OBLICUIDAD = RAD * 23.4397

const aDias = (ms: number) => ms / DIA_MS - 0.5 + J1970 - J2000

function coordsLuna(d: number) {
  const L = RAD * (218.316 + 13.176396 * d)
  const M = RAD * (134.963 + 13.064993 * d)
  const F = RAD * (93.272 + 13.22935 * d)
  const l = L + RAD * 6.289 * Math.sin(M)
  const b = RAD * 5.128 * Math.sin(F)
  const ra  = Math.atan2(Math.sin(l) * Math.cos(OBLICUIDAD) - Math.tan(b) * Math.sin(OBLICUIDAD), Math.cos(l))
  const dec = Math.asin(Math.sin(b) * Math.cos(OBLICUIDAD) + Math.cos(b) * Math.sin(OBLICUIDAD) * Math.sin(l))
  return { ra, dec }
}

/** Ángulo horario (−π, π] y altura de la luna sobre el horizonte (rad). */
export function posicionLuna(ms: number, lat: number, lon: number) {
  const d = aDias(ms)
  const c = coordsLuna(d)
  const sidereo = RAD * (280.16 + 360.9856235 * d) + RAD * lon
  let H = (sidereo - c.ra) % (2 * Math.PI)
  if (H > Math.PI) H -= 2 * Math.PI
  if (H <= -Math.PI) H += 2 * Math.PI
  const phi = RAD * lat
  const alt = Math.asin(Math.sin(phi) * Math.sin(c.dec) + Math.cos(phi) * Math.cos(c.dec) * Math.cos(H))
  return { H, alt }
}

/** Eventos lunares (salida, puesta, cénit, nadir) entre dos instantes. */
export function eventosLuna(desde: number, hasta: number, lat: number, lon: number) {
  const PASO = 5 * 60_000
  const HORIZONTE = 0.133 * RAD   // radio aparente + refracción
  const out: { tipo: 'sale' | 'se-pone' | 'cenit' | 'nadir'; ts: number }[] = []
  let t0 = desde
  let p0 = posicionLuna(t0, lat, lon)
  for (let t1 = desde + PASO; t1 <= hasta; t1 += PASO) {
    const p1 = posicionLuna(t1, lat, lon)
    const a0 = p0.alt - HORIZONTE, a1 = p1.alt - HORIZONTE
    if (a0 < 0 && a1 >= 0) out.push({ tipo: 'sale',    ts: t0 + PASO * (-a0 / (a1 - a0)) })
    if (a0 >= 0 && a1 < 0) out.push({ tipo: 'se-pone', ts: t0 + PASO * (a0 / (a0 - a1)) })
    // Cénit: el ángulo horario pasa de negativo a positivo
    if (p0.H < 0 && p1.H >= 0 && p1.H - p0.H < Math.PI) out.push({ tipo: 'cenit', ts: t0 + PASO * (-p0.H / (p1.H - p0.H)) })
    // Nadir: el ángulo horario salta de +π a −π
    if (p0.H > 0 && p1.H < 0 && p0.H - p1.H > Math.PI) {
      const h1 = p1.H + 2 * Math.PI
      out.push({ tipo: 'nadir', ts: t0 + PASO * ((Math.PI - p0.H) / (h1 - p0.H)) })
    }
    t0 = t1; p0 = p1
  }
  return out
}

const ETIQUETAS = { cenit: 'Luna arriba', nadir: 'Luna abajo', sale: 'Sale la luna', 'se-pone': 'Se pone la luna' } as const

/**
 * Períodos solunares entre `desde` y `hasta` para el lugar indicado.
 */
export function calcularPeriodosSolunares(desde: number, hasta: number, lat: number, lon: number): PeriodoSolunar[] {
  const mayorDur = 60 * 60_000   // ±1 h
  const menorDur = 30 * 60_000   // ±30 min
  return eventosLuna(desde, hasta, lat, lon)
    .map(e => {
      const mayor = e.tipo === 'cenit' || e.tipo === 'nadir'
      const dur = mayor ? mayorDur : menorDur
      return {
        tipo: (mayor ? 'mayor' : 'menor') as TipoSolunar,
        inicio: Math.round(e.ts - dur),
        fin: Math.round(e.ts + dur),
        centro: Math.round(e.ts),
        label: mayor ? 'Mayor' : 'Menor',
        detalle: ETIQUETAS[e.tipo],
      }
    })
    .sort((a, b) => a.inicio - b.inicio)
}

/**
 * Devuelve solo los próximos N períodos a partir de "ahora", filtrando los
 * que ya pasaron. Si el período actual está en curso, se incluye.
 */
export function proximosPeriodos(
  periodos: PeriodoSolunar[],
  nowMs:    number,
  cantidad = 3,
): PeriodoSolunar[] {
  return periodos
    .filter(p => p.fin >= nowMs)
    .slice(0, cantidad)
}

/** Verifica si un timestamp cae dentro de algún período. */
export function periodoEnCurso(
  periodos: PeriodoSolunar[],
  nowMs:    number,
): PeriodoSolunar | null {
  return periodos.find(p => p.inicio <= nowMs && p.fin >= nowMs) ?? null
}

export function formatHora(ts: number): string {
  return new Date(ts).toLocaleTimeString('es-AR', {
    hour: '2-digit', minute: '2-digit', hour12: false,
  })
}
