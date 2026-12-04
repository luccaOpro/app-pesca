import { useEffect, useRef, useState } from 'react'
import type { FishingLocation } from '../data/locations'

interface GeoResult {
  id: number
  name: string
  latitude: number
  longitude: number
  admin1?: string
  country_code?: string
}

interface GeoResponse {
  results?: GeoResult[]
}

function geoResultToLocation(r: GeoResult): FishingLocation {
  const parts = [r.name]
  if (r.admin1) parts.push(r.admin1)
  if (r.country_code && r.country_code !== 'AR') parts.push(r.country_code)
  return {
    id: `geo-${r.id}`,
    name: parts.join(', '),
    lat: r.latitude,
    lon: r.longitude,
    preset: false,
  }
}

export function useGeoSearch(query: string) {
  // Resultados etiquetados con la búsqueda que los produjo: "buscando" es
  // simplemente que todavía no llegó la respuesta para el texto actual.
  const [res, setRes] = useState<{ q: string; results: FishingLocation[] }>({ q: '', results: [] })
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const q = query.trim()
  const valida = q.length >= 2

  useEffect(() => {
    if (!valida) return
    const ctrl = new AbortController()
    debounceRef.current = setTimeout(() => {
      const params = new URLSearchParams({
        name: q,
        count: '8',
        language: 'es',
        format: 'json',
      })
      // Si el usuario sigue escribiendo, se cancela el pedido anterior: antes
      // una respuesta lenta de "Ti" podía pisar los resultados de "Tigre".
      fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`, { signal: ctrl.signal })
        .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() as Promise<GeoResponse> })
        .then((json) => setRes({ q, results: (json.results ?? []).map(geoResultToLocation) }))
        .catch(() => { if (!ctrl.signal.aborted) setRes({ q, results: [] }) })
    }, 300)

    return () => {
      ctrl.abort()
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [q, valida])

  return {
    results:   valida && res.q === q ? res.results : [],
    searching: valida && res.q !== q,
  }
}
