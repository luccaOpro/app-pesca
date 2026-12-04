import { ESPECIES, especiePorId, especiePorNombre, type Especie } from '../data/especies'

export interface Captura {
  id:          string
  especie:     string
  /** id del catálogo de especies (si la especie es conocida) */
  especieId?:  string
  longitud_cm?: number
  peso_kg?:    number
  lat?:        number
  lon?:        number
  notas?:      string
  carnada?:    string
  /** Devuelto al agua (pesca y devolución) */
  liberado?:   boolean
  fecha:       number   // timestamp ms
}

/** Nombres sugeridos en el formulario (derivados del catálogo). */
export const ESPECIES_COMUNES = ESPECIES.map(e => e.nombre)

export const CARNADAS = [
  'Lombriz', 'Masa', 'Filet', 'Señuelo', 'Mojarra', 'Morena',
  'Almeja', 'Cangrejo', 'Calamar', 'Mosca', 'Maíz',
]

const KEY = 'pesca:capturas'

export function getCapturas(): Captura[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') } catch { return [] }
}

export function saveCaptura(c: Captura): void {
  const arr = getCapturas()
  arr.unshift(c)
  localStorage.setItem(KEY, JSON.stringify(arr))
}

export function deleteCaptura(id: string): void {
  localStorage.setItem(KEY, JSON.stringify(getCapturas().filter(c => c.id !== id)))
}

/** Resuelve la especie del catálogo de una captura (por id o por nombre). */
export function especieDeCaptura(c: Pick<Captura, 'especie' | 'especieId'>): Especie | undefined {
  return especiePorId(c.especieId) ?? especiePorNombre(c.especie)
}

export function statsCapturas(capturas: Captura[]): {
  total: number
  especies: { nombre: string; count: number }[]
  totalEspecies: number
  mayorPez: Captura | null
  liberadas: number
} {
  const conteo: Record<string, number> = {}
  let mayor: Captura | null = null
  let liberadas = 0

  for (const c of capturas) {
    const nombre = especieDeCaptura(c)?.nombre ?? c.especie
    conteo[nombre] = (conteo[nombre] ?? 0) + 1
    if (c.liberado) liberadas++
    if (c.longitud_cm != null && (mayor == null || c.longitud_cm > (mayor.longitud_cm ?? 0))) {
      mayor = c
    }
  }

  const todas = Object.entries(conteo)
    .map(([nombre, count]) => ({ nombre, count }))
    .sort((a, b) => b.count - a.count)

  return {
    total: capturas.length,
    especies: todas.slice(0, 3),
    totalEspecies: todas.length,
    mayorPez: mayor,
    liberadas,
  }
}
