import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { APP_VERSION } from '../lib/version'
import type { UpdateInfo } from '../hooks/useAppUpdate'
import { ESTILOS_ICONO, previaIcono, type EstiloIcono } from '../lib/iconoPique'
import { aplicarRespaldo, exportarRespaldo, leerRespaldo, resumenActual, type ResumenRespaldo } from '../lib/respaldo'

const n = (c: number, uno: string, varios: string) => `${c} ${c === 1 ? uno : varios}`
const contar = (r: ResumenRespaldo) =>
  `${n(r.capturas, 'captura', 'capturas')}, ${n(r.spots, 'spot', 'spots')} y ${n(r.salidas, 'salida', 'salidas')}`

export const URL_PRIVACIDAD = 'https://luccaopro.github.io/app-pesca/privacidad.html'

const CREDITOS: Array<[string, string]> = [
  ['Pronóstico y mareas', 'Open-Meteo (open-meteo.com) · CC BY 4.0'],
  ['Mapa estándar', '© OpenStreetMap contributors · ODbL'],
  ['Mapas satelital y oceánico', 'Powered by Esri · Maxar, Earthstar Geographics, GEBCO, NOAA'],
  ['Cartas náuticas', '© OpenSeaMap contributors · CC BY-SA'],
  ['Búsqueda de lugares', 'Open-Meteo Geocoding · GeoNames · CC BY 4.0'],
  ['Fotos de especies', 'iNaturalist · cada foto muestra su autor y licencia'],
  ['Ilustraciones de peces', 'Propias de Pique'],
]

interface Props {
  onCerrar:   () => void
  update:     UpdateInfo | null
  checking:   boolean
  upToDate:   boolean
  instalando: boolean
  progreso:   number
  error:      string | null
  onCheck:    () => void
  onInstalar: () => void
  iconoActivo: boolean
  onIconoActivo: (v: boolean) => void
  iconoEstilo: EstiloIcono
  onIconoEstilo: (v: EstiloIcono) => void
  /** Nivel de pique de ahora (1 a 5), para mostrar las vistas previas */
  nivelPique: number
}

function IconSettings() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none"
         stroke="#00D1BD" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-sm text-slate-400">{label}</span>
      <span className="text-sm text-slate-300 font-medium">{value}</span>
    </div>
  )
}

export function AjustesSheet({
  onCerrar, update, checking, upToDate, instalando, progreso, error, onCheck, onInstalar,
  iconoActivo, onIconoActivo, iconoEstilo, onIconoEstilo, nivelPique,
}: Props) {
  const [resumen] = useState(resumenActual)
  const [msgDatos, setMsgDatos] = useState<{ texto: string; ok: boolean } | null>(null)
  const [aCargar, setACargar] = useState<{ r: Awaited<ReturnType<typeof leerRespaldo>>['respaldo']; resumen: ResumenRespaldo } | null>(null)
  const [creditos, setCreditos] = useState(false)
  const archivoRef = useRef<HTMLInputElement>(null)

  async function exportar() {
    setMsgDatos(null)
    try { await exportarRespaldo() }
    catch (e) {
      // Cerrar el menú de compartir sin elegir nada no es un error
      if (!/cancel/i.test(String(e))) setMsgDatos({ texto: 'No se pudo crear la copia.', ok: false })
    }
  }

  async function elegirArchivo(f: File | undefined) {
    if (!f) return
    setMsgDatos(null)
    try {
      const { respaldo, resumen } = await leerRespaldo(f)
      setACargar({ r: respaldo, resumen })
    } catch (e) {
      setMsgDatos({ texto: e instanceof Error ? e.message : 'No se pudo leer el archivo.', ok: false })
    }
    if (archivoRef.current) archivoRef.current.value = ''
  }

  function confirmarCarga() {
    if (!aCargar) return
    aplicarRespaldo(aCargar.r)
    // Recargar para que todas las pantallas lean los datos nuevos
    window.location.reload()
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[500] flex flex-col justify-end"
      style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) onCerrar() }}
    >
      <div
        className="bg-[#0E1F38] rounded-t-[28px] animate-sheet-up border-t border-white/[0.08] flex flex-col max-h-[88vh] overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Handle */}
        <div className="shrink-0 pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-white/10" />
        </div>

        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-5 pt-2 pb-3 border-b border-white/[0.04]">
          <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
            <IconSettings />
            Ajustes
          </h2>
          <button
            onClick={onCerrar}
            className="text-slate-500 hover:text-slate-300 text-xl leading-none px-2"
          >✕</button>
        </div>

        {/* Cuerpo */}
        <div className="flex-1 overflow-y-auto px-5 pt-5 pb-10 flex flex-col gap-6 overscroll-contain">

          {/* ── Actualizaciones ── */}
          <section className="flex flex-col gap-3">
            <p className="text-[10px] font-bold tracking-[0.18em] text-slate-500 uppercase">
              Actualizaciones
            </p>

            {/* Versión instalada */}
            <div className="px-3.5 py-2.5 bg-white/[0.03] rounded-xl border border-white/[0.06] flex items-center justify-between">
              <span className="text-sm text-slate-400">Versión instalada</span>
              <span className="text-sm font-mono text-teal-300 font-semibold">v{APP_VERSION}</span>
            </div>

            {/* Estado: actualización disponible */}
            {update && (
              <div className="flex flex-col gap-2">
                <div className="px-3.5 py-3 bg-teal-500/10 border border-teal-500/30 rounded-xl">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse shrink-0" />
                    <p className="text-sm font-semibold text-teal-300">
                      Nueva versión: v{update.version}
                    </p>
                  </div>
                  {update.notas && (
                    <p className="text-xs text-slate-400 ml-4 leading-relaxed">{update.notas}</p>
                  )}
                </div>
                {error && <p className="text-xs text-red-400 px-1">{error}</p>}
                <button
                  onClick={onInstalar}
                  disabled={instalando}
                  className="w-full py-3.5 rounded-2xl text-sm font-semibold btn-marea disabled:opacity-50
                             flex items-center justify-center gap-2"
                >
                  {instalando ? (
                    <>
                      <span className="w-4 h-4 rounded-full border-2 border-slate-900/60 border-t-transparent animate-spin shrink-0" />
                      Descargando {progreso}%…
                    </>
                  ) : (
                    <>
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
                           strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 3v12"/><path d="M7 10l5 5 5-5"/>
                        <path d="M5 21h14"/>
                      </svg>
                      Instalar actualización
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Estado: ya está actualizado */}
            {upToDate && !update && (
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-green-500/10 border border-green-500/25 rounded-xl">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none"
                     stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                <span className="text-sm text-green-300">¡Tenés la versión más reciente!</span>
              </div>
            )}

            {/* Botón buscar */}
            {!update && (
              <button
                onClick={onCheck}
                disabled={checking}
                className="w-full py-3 rounded-2xl text-sm font-medium border border-white/[0.09] text-slate-300
                           disabled:opacity-50 flex items-center justify-center gap-2 bg-white/[0.03]"
              >
                {checking ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-teal-400 border-t-transparent animate-spin shrink-0" />
                    Buscando actualizaciones…
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none"
                         stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="1 4 1 10 7 10"/>
                      <path d="M3.51 15a9 9 0 1 0 .49-3.28"/>
                    </svg>
                    {upToDate ? 'Volver a buscar' : 'Buscar actualizaciones'}
                  </>
                )}
              </button>
            )}

            {error && !update && (
              <p className="text-xs text-red-400 px-1">{error}</p>
            )}
          </section>

          {/* ── Tus datos ── */}
          <section className="flex flex-col gap-2">
            <p className="text-[10px] font-bold tracking-[0.18em] text-slate-500 uppercase">
              Tus datos
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              Tu bitácora vive solo en este teléfono ({contar(resumen)}).
              Guardá una copia antes de cambiar de celular o desinstalar la app.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={exportar}
                className="py-3 rounded-2xl text-sm font-semibold btn-marea">Guardar copia</button>
              <button onClick={() => archivoRef.current?.click()}
                className="py-3 rounded-2xl text-sm font-medium border border-white/[0.09] text-slate-300 bg-white/[0.03]">Cargar copia</button>
            </div>
            <input ref={archivoRef} type="file" accept="application/json,.json" className="hidden"
                   onChange={e => elegirArchivo(e.target.files?.[0])} />
            {aCargar && (
              <div className="px-3.5 py-3 bg-teal-500/10 border border-teal-500/30 rounded-xl flex flex-col gap-2">
                <p className="text-sm text-slate-200">
                  La copia del {new Date(aCargar.r.fecha).toLocaleDateString('es-AR')} tiene {contar(aCargar.resumen)}. Se suman a lo que ya tenés; no se borra nada.
                </p>
                <div className="flex gap-2">
                  <button onClick={confirmarCarga} className="flex-1 py-2.5 rounded-xl text-sm font-semibold btn-marea">Cargar</button>
                  <button onClick={() => setACargar(null)} className="flex-1 py-2.5 rounded-xl text-sm text-slate-300 border border-white/[0.09]">Cancelar</button>
                </div>
              </div>
            )}
            {msgDatos && <p className={`text-xs px-1 ${msgDatos.ok ? 'text-green-300' : 'text-red-400'}`}>{msgDatos.texto}</p>}
          </section>

          {/* ── Ícono ── */}
          <section className="flex flex-col gap-2">
            <p className="text-[10px] font-bold tracking-[0.18em] text-slate-500 uppercase">
              Ícono de la app
            </p>
            <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Estilo del ícono">
              {ESTILOS_ICONO.map(e => {
                const sel = e.id === iconoEstilo
                return (
                  <button key={e.id} type="button" role="radio" aria-checked={sel} onClick={() => onIconoEstilo(e.id)}
                    className={`flex flex-col items-center gap-1.5 p-1.5 pb-2 rounded-2xl border transition-colors press ${sel ? 'bg-teal-500/10 border-teal-400/60' : 'bg-white/[0.03] border-white/[0.06]'}`}>
                    <img src={previaIcono(e.id, iconoActivo ? nivelPique : 4)} alt="" width={56} height={56}
                         className="w-14 h-14 rounded-[16px] shadow-lg" />
                    <span className={`text-[11px] leading-tight text-center font-medium ${sel ? 'text-teal-200' : 'text-slate-400'}`}>{e.nombre}</span>
                  </button>
                )
              })}
            </div>
            <p className="text-xs text-slate-500 px-1">
              {ESTILOS_ICONO.find(e => e.id === iconoEstilo)?.idea} cuanto mejor está el pique. El ícono cambia al salir de la app.
            </p>
            <label className="px-3.5 py-3 bg-white/[0.03] rounded-xl border border-white/[0.06] flex items-center gap-3 cursor-pointer">
              <span className="flex-1">
                <span className="block text-sm text-slate-200">Mostrar el pique en el ícono</span>
                <span className="block text-xs text-slate-500 mt-0.5 leading-relaxed">
                  Se actualiza solo, hora a hora, con el pronóstico de tu lugar. Apagado, queda fijo.
                </span>
              </span>
              <input type="checkbox" checked={iconoActivo} onChange={e => onIconoActivo(e.target.checked)}
                     className="w-5 h-5 accent-teal-400 shrink-0" />
            </label>
          </section>

          {/* ── Sobre la app ── */}
          <section className="flex flex-col gap-2">
            <p className="text-[10px] font-bold tracking-[0.18em] text-slate-500 uppercase">
              Sobre la app
            </p>
            <div className="px-3.5 py-1 bg-white/[0.03] rounded-xl border border-white/[0.06] divide-y divide-white/[0.05]">
              <Row label="App" value={`Pique v${APP_VERSION}`} />
              <button onClick={() => setCreditos(v => !v)} className="w-full flex items-center justify-between py-1.5 text-left">
                <span className="text-sm text-slate-400">Créditos y licencias</span>
                <span className="text-sm text-slate-500">{creditos ? '▲' : '▼'}</span>
              </button>
              {creditos && (
                <div className="py-2 flex flex-col gap-2">
                  {CREDITOS.map(([que, quien]) => (
                    <div key={que}>
                      <p className="text-xs text-slate-300">{que}</p>
                      <p className="text-xs text-slate-500">{quien}</p>
                    </div>
                  ))}
                </div>
              )}
              <a href={URL_PRIVACIDAD} target="_blank" rel="noopener noreferrer"
                 className="w-full flex items-center justify-between py-1.5">
                <span className="text-sm text-slate-400">Política de privacidad</span>
                <span className="text-sm text-slate-500">↗</span>
              </a>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed px-1">
              Pique es una ayuda para planificar la pesca. Las mareas, el viento y los mapas son pronósticos y
              no sirven para navegar: consultá siempre los avisos oficiales de Prefectura y el estado del río antes de salir.
            </p>
          </section>

        </div>
      </div>
    </div>,
    document.body,
  )
}
