import { especieDeCaptura, type Captura } from './capturas'
import type { Track } from './tracks'
import type { Spot } from './spots'
import { ESPECIES, type Especie } from '../data/especies'

// ─────────────────────────────────────────────────────────────
//  Tipos
// ─────────────────────────────────────────────────────────────

export type Tier = 'bronce' | 'plata' | 'oro' | 'leyenda'

export type IconoLogro =
  | 'anzuelo' | 'pez' | 'trofeo' | 'regla' | 'balanza' | 'sol' | 'luna'
  | 'hoja' | 'ancla' | 'brujula' | 'reloj' | 'pin' | 'llama' | 'libro'
  | 'calendario' | 'corona' | 'olas' | 'estrella'

export interface Contexto {
  capturas: Captura[]
  tracks:   Track[]
  spots:    Spot[]
}

interface DefLogro {
  id:          string
  titulo:      string
  descripcion: string
  icono:       IconoLogro
  tier:        Tier
  meta:        number
  /** Valor actual (se compara contra `meta`). */
  valor:       (ctx: Contexto, d: Derivados) => number
}

export interface LogroEstado {
  id:           string
  titulo:       string
  descripcion:  string
  icono:        IconoLogro
  tier:         Tier
  meta:         number
  actual:       number
  pct:          number
  desbloqueado: boolean
}

interface Derivados {
  especiesIds:  Set<string>
  porEspecie:   Map<string, number>
  maxCm:        number
  maxKg:        number
  maxPorDia:    number
  estaciones:   Set<number>
  liberadas:    number
  millas:       number
  maxDuracionH: number
}

export const TIER_INFO: Record<Tier, { label: string; color: string; glow: string; xp: number }> = {
  bronce:  { label: 'Bronce',  color: '#D08C5B', glow: 'rgba(208,140,91,0.35)',  xp: 25  },
  plata:   { label: 'Plata',   color: '#C8D3DE', glow: 'rgba(200,211,222,0.35)', xp: 50  },
  oro:     { label: 'Oro',     color: '#F5B82E', glow: 'rgba(245,184,46,0.40)',  xp: 100 },
  leyenda: { label: 'Leyenda', color: '#00D1BD', glow: 'rgba(0,209,189,0.45)',   xp: 200 },
}

// ─────────────────────────────────────────────────────────────
//  Derivados
// ─────────────────────────────────────────────────────────────

function estacion(ts: number): number {
  const m = new Date(ts).getMonth() + 1
  if (m === 12 || m <= 2) return 0  // verano
  if (m <= 5)             return 1  // otoño
  if (m <= 8)             return 2  // invierno
  return 3                          // primavera
}

function derivar(ctx: Contexto): Derivados {
  const especiesIds = new Set<string>()
  const porEspecie  = new Map<string, number>()
  const porDia      = new Map<string, number>()
  const estaciones  = new Set<number>()
  let maxCm = 0, maxKg = 0, liberadas = 0

  for (const c of ctx.capturas) {
    const esp = especieDeCaptura(c)
    const key = esp?.id ?? `libre:${c.especie.toLowerCase().trim()}`
    especiesIds.add(key)
    porEspecie.set(key, (porEspecie.get(key) ?? 0) + 1)
    const dia = new Date(c.fecha).toDateString()
    porDia.set(dia, (porDia.get(dia) ?? 0) + 1)
    estaciones.add(estacion(c.fecha))
    if (c.longitud_cm != null) maxCm = Math.max(maxCm, c.longitud_cm)
    if (c.peso_kg     != null) maxKg = Math.max(maxKg, c.peso_kg)
    if (c.liberado) liberadas++
  }

  return {
    especiesIds, porEspecie, estaciones, maxCm, maxKg, liberadas,
    maxPorDia:    Math.max(0, ...porDia.values()),
    millas:       ctx.tracks.reduce((s, t) => s + (t.distancia_nm || 0), 0),
    maxDuracionH: Math.max(0, ...ctx.tracks.map(t => (t.duracion_s || 0) / 3600)),
  }
}

const hora = (ts: number) => new Date(ts).getHours()

// ─────────────────────────────────────────────────────────────
//  Definición de logros
// ─────────────────────────────────────────────────────────────

const LOGROS: DefLogro[] = [
  // Capturas
  { id: 'primer-pique', titulo: 'Primer pique', descripcion: 'Registrá tu primera captura.',
    icono: 'anzuelo', tier: 'bronce', meta: 1, valor: c => c.capturas.length },
  { id: 'mano-caliente', titulo: 'Mano caliente', descripcion: 'Llegá a 10 capturas registradas.',
    icono: 'llama', tier: 'bronce', meta: 10, valor: c => c.capturas.length },
  { id: 'veterano', titulo: 'Veterano del muelle', descripcion: 'Llegá a 50 capturas registradas.',
    icono: 'estrella', tier: 'plata', meta: 50, valor: c => c.capturas.length },
  { id: 'centenario', titulo: 'Centenario', descripcion: 'Llegá a 100 capturas registradas.',
    icono: 'corona', tier: 'oro', meta: 100, valor: c => c.capturas.length },
  { id: 'jornada-epica', titulo: 'Jornada épica', descripcion: '5 capturas en un mismo día.',
    icono: 'calendario', tier: 'plata', meta: 5, valor: (_, d) => d.maxPorDia },

  // Especies
  { id: 'coleccionista', titulo: 'Coleccionista', descripcion: 'Pescá 5 especies distintas.',
    icono: 'libro', tier: 'bronce', meta: 5, valor: (_, d) => d.especiesIds.size },
  { id: 'naturalista', titulo: 'Naturalista', descripcion: 'Pescá 10 especies distintas.',
    icono: 'libro', tier: 'plata', meta: 10, valor: (_, d) => d.especiesIds.size },
  { id: 'enciclopedia', titulo: 'Enciclopedia viviente', descripcion: 'Pescá 18 especies distintas.',
    icono: 'libro', tier: 'leyenda', meta: 18, valor: (_, d) => d.especiesIds.size },
  { id: 'tigre-del-rio', titulo: 'Tigre del río', descripcion: 'Sacá un Dorado.',
    icono: 'trofeo', tier: 'oro', meta: 1, valor: (_, d) => d.porEspecie.get('dorado') ?? 0 },
  { id: 'gigante-pintado', titulo: 'Gigante pintado', descripcion: 'Sacá un Surubí.',
    icono: 'trofeo', tier: 'oro', meta: 1, valor: (_, d) => d.porEspecie.get('surubi') ?? 0 },
  { id: 'corvinero', titulo: 'Corvinero', descripcion: 'Sacá una Corvina negra.',
    icono: 'trofeo', tier: 'oro', meta: 1, valor: (_, d) => d.porEspecie.get('corvina-negra') ?? 0 },
  { id: 'pejerreyero', titulo: 'Pejerreyero', descripcion: 'Sacá 20 pejerreyes.',
    icono: 'pez', tier: 'plata', meta: 20, valor: (_, d) => d.porEspecie.get('pejerrey') ?? 0 },
  { id: 'todo-el-anio', titulo: 'Todo el año', descripcion: 'Capturas en las 4 estaciones.',
    icono: 'sol', tier: 'plata', meta: 4, valor: (_, d) => d.estaciones.size },

  // Piezas
  { id: 'pieza-trofeo', titulo: 'Pieza de trofeo', descripcion: 'Una captura de 60 cm o más.',
    icono: 'regla', tier: 'plata', meta: 60, valor: (_, d) => d.maxCm },
  { id: 'monstruo', titulo: 'Monstruo', descripcion: 'Una captura de 100 cm o más.',
    icono: 'regla', tier: 'leyenda', meta: 100, valor: (_, d) => d.maxCm },
  { id: 'pesado', titulo: 'Peso pesado', descripcion: 'Una captura de 10 kg o más.',
    icono: 'balanza', tier: 'oro', meta: 10, valor: (_, d) => d.maxKg },

  // Hábitos
  { id: 'madrugador', titulo: 'Madrugador', descripcion: 'Una captura antes de las 7 de la mañana.',
    icono: 'sol', tier: 'bronce', meta: 1,
    valor: c => c.capturas.filter(x => hora(x.fecha) >= 4 && hora(x.fecha) < 7).length },
  { id: 'ave-nocturna', titulo: 'Ave nocturna', descripcion: 'Una captura entre las 22 y las 4.',
    icono: 'luna', tier: 'bronce', meta: 1,
    valor: c => c.capturas.filter(x => hora(x.fecha) >= 22 || hora(x.fecha) < 4).length },
  { id: 'devolucion', titulo: 'Pesca y devolución', descripcion: 'Devolvé 10 peces al agua.',
    icono: 'hoja', tier: 'plata', meta: 10, valor: (_, d) => d.liberadas },

  // Salidas / mapa
  { id: 'zarpamos', titulo: 'Zarpamos', descripcion: 'Grabá tu primera salida en el mapa.',
    icono: 'ancla', tier: 'bronce', meta: 1, valor: c => c.tracks.length },
  { id: 'navegante', titulo: 'Navegante', descripcion: 'Acumulá 25 millas náuticas grabadas.',
    icono: 'brujula', tier: 'plata', meta: 25, valor: (_, d) => Math.floor(d.millas * 10) / 10 },
  { id: 'maraton', titulo: 'Maratón', descripcion: 'Una salida de 4 horas o más.',
    icono: 'reloj', tier: 'plata', meta: 4, valor: (_, d) => Math.floor(d.maxDuracionH * 10) / 10 },
  { id: 'cartografo', titulo: 'Cartógrafo', descripcion: 'Guardá 5 spots en el mapa.',
    icono: 'pin', tier: 'bronce', meta: 5, valor: c => c.spots.length },
]

export function evaluarLogros(ctx: Contexto): LogroEstado[] {
  const d = derivar(ctx)
  return LOGROS.map(l => {
    const actual = l.valor(ctx, d)
    return {
      id: l.id, titulo: l.titulo, descripcion: l.descripcion, icono: l.icono,
      tier: l.tier, meta: l.meta, actual,
      pct:          Math.min(1, actual / l.meta),
      desbloqueado: actual >= l.meta,
    }
  })
}

// ─────────────────────────────────────────────────────────────
//  Nivel / XP
// ─────────────────────────────────────────────────────────────

export const RANGOS = [
  { nombre: 'Grumete',       xp: 0    },
  { nombre: 'Marinero',      xp: 100  },
  { nombre: 'Pescador',      xp: 300  },
  { nombre: 'Baqueano',      xp: 700  },
  { nombre: 'Capitán',       xp: 1500 },
  { nombre: 'Lobo de río',   xp: 3000 },
  { nombre: 'Leyenda',       xp: 6000 },
] as const

const XP_RAREZA: Record<Especie['rareza'], number> = { comun: 25, buscada: 40, trofeo: 60 }

export interface Nivel {
  xp:        number
  nivel:     number         // 1-based
  rango:     string
  siguiente: string | null
  xpDesde:   number
  xpHasta:   number | null
  pct:       number
}

export function calcularNivel(ctx: Contexto, logros: LogroEstado[]): Nivel {
  let xp = 0
  const vistas = new Set<string>()
  // Capturas en orden cronológico para premiar la primera de cada especie
  const orden = [...ctx.capturas].sort((a, b) => a.fecha - b.fecha)
  for (const c of orden) {
    xp += 10 + Math.floor((c.longitud_cm ?? 0) / 5) + (c.liberado ? 5 : 0)
    const esp = especieDeCaptura(c)
    const key = esp?.id ?? c.especie.toLowerCase().trim()
    if (!vistas.has(key)) {
      vistas.add(key)
      xp += esp ? XP_RAREZA[esp.rareza] : 15
    }
  }
  for (const t of ctx.tracks) xp += Math.min(40, 5 + Math.round((t.distancia_nm || 0) * 2))
  xp += ctx.spots.length * 3
  for (const l of logros) if (l.desbloqueado) xp += TIER_INFO[l.tier].xp

  let idx = 0
  RANGOS.forEach((r, i) => { if (xp >= r.xp) idx = i })
  const actual = RANGOS[idx]
  const sig    = RANGOS[idx + 1]
  return {
    xp,
    nivel:     idx + 1,
    rango:     actual.nombre,
    siguiente: sig?.nombre ?? null,
    xpDesde:   actual.xp,
    xpHasta:   sig?.xp ?? null,
    pct:       sig ? (xp - actual.xp) / (sig.xp - actual.xp) : 1,
  }
}

// ─────────────────────────────────────────────────────────────
//  Ranking / récords
// ─────────────────────────────────────────────────────────────

/** Ordena capturas por tamaño: largo primero, peso como desempate/alternativa. */
export function rankingPiezas(capturas: Captura[], n = 10): Captura[] {
  return capturas
    .filter(c => (c.longitud_cm ?? 0) > 0 || (c.peso_kg ?? 0) > 0)
    .sort((a, b) =>
      (b.longitud_cm ?? 0) - (a.longitud_cm ?? 0) ||
      (b.peso_kg ?? 0) - (a.peso_kg ?? 0))
    .slice(0, n)
}

export interface RecordEspecie {
  especie:  Especie | null
  nombre:   string
  cantidad: number
  mejor:    Captura | null
}

export function recordsPorEspecie(capturas: Captura[]): RecordEspecie[] {
  const map = new Map<string, RecordEspecie>()
  for (const c of capturas) {
    const esp = especieDeCaptura(c)
    const key = esp?.id ?? c.especie.toLowerCase().trim()
    const r = map.get(key) ?? { especie: esp ?? null, nombre: esp?.nombre ?? c.especie, cantidad: 0, mejor: null }
    r.cantidad++
    const m = r.mejor
    if ((c.longitud_cm ?? 0) > (m?.longitud_cm ?? 0) ||
        ((c.longitud_cm ?? 0) === (m?.longitud_cm ?? 0) && (c.peso_kg ?? 0) > (m?.peso_kg ?? 0))) {
      r.mejor = c
    }
    map.set(key, r)
  }
  return [...map.values()].sort((a, b) => b.cantidad - a.cantidad)
}

/** IDs de capturas que son récord personal de su especie (por largo o peso). */
export function idsRecordPersonal(capturas: Captura[]): Set<string> {
  const ids = new Set<string>()
  for (const r of recordsPorEspecie(capturas)) {
    if (r.mejor && r.cantidad > 1 && ((r.mejor.longitud_cm ?? 0) > 0 || (r.mejor.peso_kg ?? 0) > 0)) {
      ids.add(r.mejor.id)
    }
  }
  return ids
}

/** Cantidad de especies del catálogo ya pescadas. */
export function especiesDelCatalogoPescadas(capturas: Captura[]): Set<string> {
  const s = new Set<string>()
  for (const c of capturas) {
    const e = especieDeCaptura(c)
    if (e) s.add(e.id)
  }
  return s
}

export { ESPECIES }

// ─────────────────────────────────────────────────────────────
//  "Vistos" — para marcar logros nuevos
// ─────────────────────────────────────────────────────────────

const VISTOS_KEY = 'pesca:logros-vistos'

export function getLogrosVistos(): Set<string> {
  try { return new Set(JSON.parse(localStorage.getItem(VISTOS_KEY) ?? '[]') as string[]) }
  catch { return new Set() }
}

export function marcarLogrosVistos(ids: string[]): void {
  try { localStorage.setItem(VISTOS_KEY, JSON.stringify(ids)) } catch { /* ignorar */ }
}
