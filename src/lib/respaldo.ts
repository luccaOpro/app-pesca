import { Capacitor } from '@capacitor/core'
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

/**
 * Copia de seguridad de la bitácora.
 *
 * Todo vive en el teléfono; si se cambia de celular o se desinstala la app,
 * se pierde. Esto arma un archivo con capturas, spots, salidas grabadas y
 * logros para guardarlo (Drive, WhatsApp, mail) y volver a cargarlo.
 */

const LISTAS = ['pesca:capturas', 'pesca:spots', 'pesca:tracks'] as const
const OTRAS  = ['pesca:logros-vistos', 'pesca:location', 'pesca:recents'] as const

interface Respaldo {
  app:     'pique'
  version: 1
  fecha:   number
  datos:   Record<string, unknown>
}

export interface ResumenRespaldo { capturas: number; spots: number; salidas: number }

function leer(clave: string): unknown {
  try { return JSON.parse(localStorage.getItem(clave) ?? 'null') } catch { return null }
}

const largo = (v: unknown) => (Array.isArray(v) ? v.length : 0)

export function resumenActual(): ResumenRespaldo {
  return {
    capturas: largo(leer('pesca:capturas')),
    spots:    largo(leer('pesca:spots')),
    salidas:  largo(leer('pesca:tracks')),
  }
}

export async function exportarRespaldo(): Promise<void> {
  const datos: Record<string, unknown> = {}
  for (const k of [...LISTAS, ...OTRAS]) {
    const v = leer(k)
    if (v !== null) datos[k] = v
  }
  const r: Respaldo = { app: 'pique', version: 1, fecha: Date.now(), datos }
  const texto  = JSON.stringify(r)
  const nombre = `pique-bitacora-${new Date().toISOString().slice(0, 10)}.json`

  if (Capacitor.isNativePlatform()) {
    const { uri } = await Filesystem.writeFile({
      path: nombre, data: texto, directory: Directory.Cache, encoding: Encoding.UTF8,
    })
    await Share.share({ title: 'Copia de mi bitácora de Pique', files: [uri], dialogTitle: 'Guardar la copia en…' })
    return
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([texto], { type: 'application/json' }))
  a.download = nombre
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}

/** Lee y valida un archivo de copia. Lanza un Error con un mensaje para mostrar. */
export async function leerRespaldo(archivo: File): Promise<{ respaldo: Respaldo; resumen: ResumenRespaldo }> {
  let r: Respaldo
  try {
    r = JSON.parse(await archivo.text())
  } catch {
    throw new Error('El archivo no es una copia de Pique.')
  }
  if (r?.app !== 'pique' || typeof r.datos !== 'object' || r.datos === null) {
    throw new Error('El archivo no es una copia de Pique.')
  }
  return {
    respaldo: r,
    resumen: {
      capturas: largo(r.datos['pesca:capturas']),
      spots:    largo(r.datos['pesca:spots']),
      salidas:  largo(r.datos['pesca:tracks']),
    },
  }
}

/**
 * Suma la copia a lo que ya hay: no borra nada. Si un registro está en los
 * dos lados (mismo id) queda el del teléfono.
 */
export function aplicarRespaldo(r: Respaldo): void {
  for (const k of LISTAS) {
    const nuevos = r.datos[k]
    if (!Array.isArray(nuevos)) continue
    const actuales = leer(k)
    const lista = Array.isArray(actuales) ? [...actuales] : []
    const ids = new Set(lista.map(x => (x as { id?: string })?.id))
    for (const x of nuevos) {
      const id = (x as { id?: unknown })?.id
      if (typeof id === 'string' && !ids.has(id)) { lista.push(x); ids.add(id) }
    }
    // Todas las listas se muestran de la más nueva a la más vieja
    const fecha = (x: unknown) => Number((x as { fecha?: number })?.fecha) || 0
    lista.sort((a, b) => fecha(b) - fecha(a))
    localStorage.setItem(k, JSON.stringify(lista))
  }
  const vistos = r.datos['pesca:logros-vistos']
  if (Array.isArray(vistos)) {
    const a = leer('pesca:logros-vistos')
    localStorage.setItem('pesca:logros-vistos', JSON.stringify([...new Set([...(Array.isArray(a) ? a : []), ...vistos])]))
  }
  for (const k of ['pesca:location', 'pesca:recents'] as const) {
    if (r.datos[k] != null && localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify(r.datos[k]))
  }
}
