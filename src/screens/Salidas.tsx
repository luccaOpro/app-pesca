import { useCallback, useMemo, useState } from 'react'
import { AppHeader } from '../components/AppHeader'
import { getTracks, deleteTrack, exportTrackGPX, formatDuracion, formatFechaTrack, type Track } from '../lib/tracks'
import { getCapturas, saveCaptura, deleteCaptura, especieDeCaptura, type Captura } from '../lib/capturas'
import { getSpots } from '../lib/spots'
import { calcularNivel, evaluarLogros, getLogrosVistos, marcarLogrosVistos, type LogroEstado } from '../lib/logros'
import type { Especie } from '../data/especies'
import { MapasOffline } from './MapasOffline'
import { NuevaCapturaForm } from './bitacora/NuevaCapturaForm'
import { CapturasTab } from './bitacora/CapturasTab'
import { LogrosTab } from './bitacora/LogrosTab'
import { EspeciesTab } from './bitacora/EspeciesTab'
import { EspecieSheet } from '../components/EspecieSheet'
import { LogroToast } from '../components/Medalla'
import { EstadoVacio, Icono, Segmentado } from '../components/ui'

type PantallaVista = 'lista' | 'mapas'
export type SubTabBitacora = 'salidas' | 'capturas' | 'logros' | 'especies'

interface Props {
  onIniciarSalida?: () => void
  locationName?:    string
  onLocationClick?: () => void
  /** Sub-tab inicial (p. ej. al venir desde "Especies en temporada" del inicio) */
  subTabInicial?:   SubTabBitacora
}

// ─────────────────────────────────────────────────────────────
//  Track card con mini-recorrido
// ─────────────────────────────────────────────────────────────

function MiniRuta({ track }: { track: Track }) {
  const pts = track.puntos
  if (pts.length < 2) {
    return (
      <div className="w-full h-full flex items-center justify-center text-marea/60">
        <Icono n="track" size={22} />
      </div>
    )
  }
  const lats = pts.map(p => p.lat), lons = pts.map(p => p.lon)
  const minLa = Math.min(...lats), maxLa = Math.max(...lats)
  const minLo = Math.min(...lons), maxLo = Math.max(...lons)
  const span = Math.max(maxLa - minLa, maxLo - minLo, 1e-5)
  const S = 64, PAD = 9
  const step = Math.max(1, Math.floor(pts.length / 80))
  const coords = pts.filter((_, i) => i % step === 0 || i === pts.length - 1).map(p => [
    PAD + ((p.lon - minLo) / span) * (S - PAD * 2) + ((span - (maxLo - minLo)) / span) * (S - PAD * 2) / 2,
    S - PAD - ((p.lat - minLa) / span) * (S - PAD * 2) - ((span - (maxLa - minLa)) / span) * (S - PAD * 2) / 2,
  ])
  const d = coords.map((c, i) => `${i ? 'L' : 'M'}${c[0].toFixed(1)},${c[1].toFixed(1)}`).join(' ')
  const [x0, y0] = coords[0]
  const [x1, y1] = coords[coords.length - 1]
  return (
    <svg viewBox={`0 0 ${S} ${S}`} className="w-full h-full">
      <path d={d} fill="none" stroke="#00D1BD" strokeOpacity="0.25" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#5EF2E1" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x0} cy={y0} r="2.8" fill="#0B1928" stroke="#5EF2E1" strokeWidth="1.5" />
      <circle cx={x1} cy={y1} r="3" fill="#F5B82E" />
    </svg>
  )
}

function TrackCard({ track, onEliminar }: { track: Track; onEliminar: () => void }) {
  const maxVel = track.puntos.length > 0
    ? Math.max(...track.puntos.map(p => p.velocidad_kts ?? 0))
    : 0
  const [exportando, setExportando] = useState(false)
  const [confirmar, setConfirmar]   = useState(false)

  async function handleExport() {
    setExportando(true)
    try { await exportTrackGPX(track) } finally { setExportando(false) }
  }

  return (
    <div className="card-glass rounded-2xl p-2.5 pr-3 flex gap-3">
      <div className="shrink-0 w-[74px] h-[74px] rounded-xl overflow-hidden border border-marea/15"
           style={{ background: 'radial-gradient(circle at 30% 20%, rgba(0,209,189,0.16), rgba(6,13,24,0.6))' }}>
        <MiniRuta track={track} />
      </div>
      <div className="flex-1 min-w-0 py-0.5">
        <div className="flex items-start gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-[15px] font-bold text-slate-50 truncate">{track.nombre}</p>
            <p className="text-[11.5px] text-slate-500 -mt-0.5 capitalize">{formatFechaTrack(track.fecha).replace(/\./g, '')}</p>
          </div>
          {confirmar ? (
            <div className="flex items-center gap-1 shrink-0 animate-fade-in">
              <button onClick={() => setConfirmar(false)} className="text-[11px] font-semibold text-slate-400 px-2 py-1 rounded-lg bg-white/[0.05]">No</button>
              <button onClick={onEliminar} className="text-[11px] font-bold text-white px-2 py-1 rounded-lg bg-red-500/80">Borrar</button>
            </div>
          ) : (
            <div className="flex items-center shrink-0 -mt-0.5">
              <button
                onClick={handleExport}
                disabled={exportando || track.puntos.length === 0}
                className="text-slate-500 hover:text-marea transition-colors p-1.5 disabled:opacity-30"
                title="Exportar GPX"
              >
                {exportando
                  ? <span className="w-4 h-4 inline-block rounded-full border-2 border-marea border-t-transparent animate-spin" />
                  : <Icono n="descarga" size={16} />}
              </button>
              <button onClick={() => setConfirmar(true)} className="text-slate-600 hover:text-red-400 transition-colors p-1.5" title="Eliminar">
                <Icono n="basura" size={15} />
              </button>
            </div>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2 mt-2">
          <Stat label="Distancia" value={track.distancia_nm.toFixed(2)} unit="mn" />
          <Stat label="Tiempo" value={formatDuracion(track.duracion_s)} />
          <Stat label="Vel. máx" value={maxVel > 0 ? maxVel.toFixed(1) : '—'} unit={maxVel > 0 ? 'kt' : undefined} />
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[9px] font-bold tracking-[0.12em] text-slate-600 uppercase">{label}</p>
      <p className="text-[14px] font-mono font-semibold text-slate-200 truncate">
        {value}{unit && <span className="text-[10px] text-slate-500 ml-0.5">{unit}</span>}
      </p>
    </div>
  )
}

function ResumenSalidas({ tracks }: { tracks: Track[] }) {
  const millas = tracks.reduce((s, t) => s + t.distancia_nm, 0)
  const horas  = tracks.reduce((s, t) => s + t.duracion_s, 0)
  return (
    <div className="card-glass rounded-3xl p-4 grid grid-cols-3 gap-2 relative overflow-hidden">
      <div className="absolute -left-10 -top-12 w-40 h-40 rounded-full bg-marea/10 blur-2xl pointer-events-none" />
      {[
        { v: String(tracks.length), l: 'Salidas' },
        { v: millas.toFixed(1), l: 'Millas', u: 'mn' },
        { v: formatDuracion(horas), l: 'En el agua' },
      ].map(x => (
        <div key={x.l} className="flex flex-col items-center relative">
          <p className="text-[22px] font-extrabold leading-none tracking-tight text-slate-50">
            {x.v}{x.u && <span className="text-[11px] text-slate-500 font-semibold ml-0.5">{x.u}</span>}
          </p>
          <p className="label-caps !text-[9px] mt-1.5">{x.l}</p>
        </div>
      ))}
    </div>
  )
}

/** Marca como vistos los logros desbloqueados y devuelve los que eran nuevos. */
function registrarVistos(logros: LogroEstado[]): Set<string> {
  const vistos = getLogrosVistos()
  const desbloqueados = logros.filter(l => l.desbloqueado).map(l => l.id)
  const nuevos = desbloqueados.filter(id => !vistos.has(id))
  if (nuevos.length) marcarLogrosVistos([...new Set([...vistos, ...desbloqueados])])
  return new Set(nuevos)
}

// ─────────────────────────────────────────────────────────────
//  Pantalla principal
// ─────────────────────────────────────────────────────────────

export function Salidas({ onIniciarSalida, locationName, onLocationClick, subTabInicial }: Props) {
  const [pantallaVista, setPantallaVista] = useState<PantallaVista>('lista')
  const [subTab,        setSubTab]        = useState<SubTabBitacora>(subTabInicial ?? 'capturas')
  const [tracks,        setTracks]        = useState<Track[]>(() => getTracks())
  const [capturas,      setCapturas]      = useState<Captura[]>(() => getCapturas())
  const [spots,         setSpots]         = useState(() => getSpots())
  const [formAbierto,   setFormAbierto]   = useState<{ especie?: Especie } | null>(null)
  const [fichaEspecie,  setFichaEspecie]  = useState<Especie | null>(null)
  const [toast,         setToast]         = useState<LogroEstado[] | null>(null)
  // Logros "nuevos" que se muestran con badge durante esta visita a la pestaña Logros
  const [nuevosVisita,  setNuevosVisita]  = useState<Set<string>>(() =>
    subTabInicial === 'logros'
      ? registrarVistos(evaluarLogros({ capturas: getCapturas(), tracks: getTracks(), spots: getSpots() }))
      : new Set())
  const [vistos,        setVistos]        = useState<Set<string>>(() => getLogrosVistos())

  const ctx    = useMemo(() => ({ capturas, tracks, spots }), [capturas, tracks, spots])
  const logros = useMemo(() => evaluarLogros(ctx), [ctx])
  const nivel  = useMemo(() => calcularNivel(ctx, logros), [ctx, logros])
  const hayNuevos = logros.some(l => l.desbloqueado && !vistos.has(l.id))

  function refrescar() {
    setTracks(getTracks())
    setCapturas(getCapturas())
    setSpots(getSpots())
  }

  function cambiarSubTab(t: SubTabBitacora) {
    if (t === 'logros') {
      // Marcar como vistos, pero mantener el badge "NUEVO" en esta visita
      setNuevosVisita(registrarVistos(logros))
      setVistos(getLogrosVistos())
    } else {
      setNuevosVisita(new Set())
    }
    setSubTab(t)
  }

  function handleEliminarTrack(id: string) {
    deleteTrack(id)
    setTracks(getTracks())
  }

  function handleEliminarCaptura(id: string) {
    deleteCaptura(id)
    setCapturas(getCapturas())
  }

  function handleGuardarCaptura(data: Omit<Captura, 'id' | 'fecha'>) {
    const antes = new Set(logros.filter(l => l.desbloqueado).map(l => l.id))
    saveCaptura({ ...data, id: Date.now().toString(), fecha: Date.now() })
    const nuevas = getCapturas()
    setCapturas(nuevas)
    setFormAbierto(null)
    setSubTab('capturas')
    const despues = evaluarLogros({ capturas: nuevas, tracks, spots })
    const orden = { leyenda: 0, oro: 1, plata: 2, bronce: 3 }
    const recien = despues
      .filter(l => l.desbloqueado && !antes.has(l.id))
      .sort((a, b) => orden[a.tier] - orden[b.tier])
    if (recien.length) setToast(recien)
  }

  const cerrarToast = useCallback(() => setToast(null), [])

  if (pantallaVista === 'mapas') return <MapasOffline onBack={() => { refrescar(); setPantallaVista('lista') }} />

  return (
    <div className="flex flex-col h-full">

      {locationName && onLocationClick && (
        <AppHeader
          titulo="Bitácora"
          subtitulo={`Nivel ${nivel.nivel} · ${nivel.rango}`}
          locationName={locationName}
          onLocationClick={onLocationClick}
          extra={
            <button
              onClick={() => setPantallaVista('mapas')}
              className="w-9 h-9 rounded-full bg-white/[0.05] border border-white/[0.09] flex items-center justify-center text-slate-400 hover:text-slate-200 press"
              title="Mapas offline"
              aria-label="Mapas offline"
            >
              <Icono n="mapa" size={16} />
            </button>
          }
        />
      )}

      {/* Sub-tabs */}
      <div className="shrink-0 px-4 pt-3 pb-3 max-w-md mx-auto w-full">
        <Segmentado<SubTabBitacora>
          activo={subTab}
          onChange={cambiarSubTab}
          acento={subTab === 'salidas' ? '#00D1BD' : subTab === 'especies' ? '#5EF2E1' : '#F5B82E'}
          items={[
            { id: 'capturas', label: 'Capturas' },
            { id: 'salidas',  label: 'Salidas' },
            { id: 'logros',   label: 'Logros',   badge: hayNuevos },
            { id: 'especies', label: 'Especies' },
          ]}
        />
      </div>

      {/* Contenido */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        <div className="max-w-md mx-auto w-full px-4 pb-4">
          {subTab === 'salidas' && (
            tracks.length === 0 ? (
              <EstadoVacio
                icono="track"
                titulo="Sin salidas registradas"
                texto="Grabá tu recorrido desde el mapa: distancia, tiempo y ruta quedan guardados acá."
              />
            ) : (
              <div className="flex flex-col gap-2.5 animate-rise">
                <ResumenSalidas tracks={tracks} />
                {tracks.map(t => (
                  <TrackCard key={t.id} track={t} onEliminar={() => handleEliminarTrack(t.id)} />
                ))}
              </div>
            )
          )}

          {subTab === 'capturas' && (
            <CapturasTab capturas={capturas} onEliminar={handleEliminarCaptura} onAbrirEspecie={setFichaEspecie} />
          )}

          {subTab === 'logros' && (
            <LogrosTab capturas={capturas} logros={logros} nivel={nivel} nuevos={nuevosVisita} onAbrirEspecie={setFichaEspecie} />
          )}

          {subTab === 'especies' && (
            <EspeciesTab capturas={capturas} onAbrir={setFichaEspecie} />
          )}
        </div>
      </div>

      {/* Acción principal */}
      {(subTab === 'salidas' || subTab === 'capturas') && (
        <div className="shrink-0 px-4 pb-4 pt-2 max-w-md mx-auto w-full">
          {subTab === 'salidas' ? (
            <button
              onClick={onIniciarSalida}
              className="w-full py-4 rounded-2xl text-[15px] font-bold btn-marea press flex items-center justify-center gap-2"
            >
              <Icono n="brujula" size={18} stroke={2.2} />
              Ir al mapa y grabar
            </button>
          ) : (
            <button
              onClick={() => setFormAbierto({})}
              className="w-full py-4 rounded-2xl text-[15px] font-bold btn-sol press flex items-center justify-center gap-2"
            >
              <Icono n="mas" size={18} stroke={2.6} />
              Registrar captura
            </button>
          )}
        </div>
      )}

      {formAbierto && (
        <NuevaCapturaForm
          especieInicial={formAbierto.especie}
          onGuardar={handleGuardarCaptura}
          onCancelar={() => setFormAbierto(null)}
        />
      )}

      {fichaEspecie && (
        <EspecieSheet
          especie={fichaEspecie}
          capturas={capturas.filter(c => especieDeCaptura(c)?.id === fichaEspecie.id)}
          onCerrar={() => setFichaEspecie(null)}
          onRegistrar={e => { setFichaEspecie(null); setFormAbierto({ especie: e }) }}
        />
      )}

      {toast && <LogroToast logros={toast} onCerrar={cerrarToast} />}
    </div>
  )
}
