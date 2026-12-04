import { useEffect, useState } from 'react'
import type { Especie } from '../data/especies'

/**
 * Fotos reales de especies desde iNaturalist (sólo fotos con licencia
 * Creative Commons, con su atribución). Se resuelven en el dispositivo la
 * primera vez y quedan cacheadas: la URL en localStorage y la imagen en la
 * caché HTTP del WebView. Sin conexión se muestra la ilustración de la app.
 */

export interface FotoEspecie {
  thumb:       string   // ~500 px
  hd:          string   // ~1024 px
  atribucion:  string
  licencia:    string
  fuente:      string   // link a la observación/taxón
}

interface Entrada { foto: FotoEspecie | null; ts: number }

const CACHE_KEY   = 'pesca:fotos-especies:v1'
const REINTENTO_MS = 3 * 24 * 3600_000   // si no se encontró, reintentar a los 3 días
const API = 'https://api.inaturalist.org/v1'

let cache: Record<string, Entrada> | null = null

function leerCache(): Record<string, Entrada> {
  if (cache) return cache
  try { cache = JSON.parse(localStorage.getItem(CACHE_KEY) ?? '{}') } catch { cache = {} }
  return cache!
}

function guardarCache() {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(cache ?? {})) } catch { /* ignorar */ }
}

export function fotoCacheada(id: string): FotoEspecie | null | undefined {
  const e = leerCache()[id]
  if (!e) return undefined
  if (!e.foto && Date.now() - e.ts > REINTENTO_MS) return undefined
  return e.foto
}

// ── Cola: la API pide no más de ~1 request/seg ────────────────────────────

const enCurso = new Map<string, Promise<FotoEspecie | null>>()
let cola: Promise<unknown> = Promise.resolve()

function encolar<T>(fn: () => Promise<T>): Promise<T> {
  const p = cola.then(fn, fn)
  cola = p.then(() => new Promise(r => setTimeout(r, 450)), () => new Promise(r => setTimeout(r, 450)))
  return p
}

interface INatPhoto {
  url?:          string
  medium_url?:   string
  square_url?:   string
  license_code?: string | null
  attribution?:  string
}

interface INatTaxon {
  id:             number
  name:           string
  default_photo?: INatPhoto | null
  taxon_photos?:  { photo: INatPhoto }[]
}

function tamano(url: string, size: 'medium' | 'large'): string {
  return url.replace(/\/(square|small|thumb|medium|large|original)\.(jpe?g|png|webp)/i, `/${size}.$2`)
}

function aFoto(p: INatPhoto, taxonId: number): FotoEspecie | null {
  const base = p.medium_url ?? p.url ?? p.square_url
  if (!base || !p.license_code) return null
  return {
    thumb:      tamano(base, 'medium'),
    hd:         tamano(base, 'large'),
    atribucion: p.attribution ?? '',
    licencia:   p.license_code.toUpperCase(),
    fuente:     `https://www.inaturalist.org/taxa/${taxonId}`,
  }
}

async function buscarTaxon(nombre: string): Promise<INatTaxon | null> {
  const r = await fetch(`${API}/taxa?q=${encodeURIComponent(nombre)}&is_active=true&per_page=10`)
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  const j = await r.json() as { results?: INatTaxon[] }
  const lower = nombre.toLowerCase()
  return j.results?.find(t => t.name.toLowerCase() === lower) ?? null
}

async function resolver(especie: Especie): Promise<FotoEspecie | null> {
  const nombres = [especie.cientifico, ...(especie.cientificoAlt ?? [])]
  for (const n of nombres) {
    const taxon = await encolar(() => buscarTaxon(n))
    if (!taxon) continue
    const directa = taxon.default_photo ? aFoto(taxon.default_photo, taxon.id) : null
    if (directa) return directa
    // La foto por defecto no tiene licencia libre: buscar otra del taxón
    const det = await encolar(async () => {
      const r = await fetch(`${API}/taxa/${taxon.id}`)
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      return (await r.json() as { results?: INatTaxon[] }).results?.[0] ?? null
    })
    for (const tp of det?.taxon_photos ?? []) {
      const f = aFoto(tp.photo, taxon.id)
      if (f) return f
    }
  }
  return null
}

export function obtenerFoto(especie: Especie): Promise<FotoEspecie | null> {
  const c = fotoCacheada(especie.id)
  if (c !== undefined) return Promise.resolve(c)
  const pend = enCurso.get(especie.id)
  if (pend) return pend

  const p = resolver(especie)
    .then(foto => {
      leerCache()[especie.id] = { foto, ts: Date.now() }
      guardarCache()
      return foto
    })
    .catch(() => null)   // error de red: no cachear, se reintenta la próxima vez
    .finally(() => enCurso.delete(especie.id))
  enCurso.set(especie.id, p)
  return p
}

/** Hook: foto de la especie (null mientras carga o si no hay). */
export function useFotoEspecie(especie: Especie | undefined | null): FotoEspecie | null {
  const [resuelta, setResuelta] = useState<{ id: string; foto: FotoEspecie | null } | null>(null)

  useEffect(() => {
    if (!especie || fotoCacheada(especie.id) !== undefined) return
    let vivo = true
    obtenerFoto(especie).then(foto => { if (vivo) setResuelta({ id: especie.id, foto }) })
    return () => { vivo = false }
  }, [especie])

  if (!especie) return null
  const c = fotoCacheada(especie.id)
  if (c !== undefined) return c
  return resuelta?.id === especie.id ? resuelta.foto : null
}
