import { useMemo, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { Geolocation } from '@capacitor/geolocation'
import { ESPECIES, buscarEspecies, especiePorNombre, type Especie } from '../../data/especies'
import { CARNADAS, type Captura } from '../../lib/capturas'
import { FotoEspecie } from '../../components/FotoEspecie'
import { Icono, Sheet } from '../../components/ui'

async function obtenerPosicionActual(): Promise<{ lat: number; lon: number } | null> {
  try {
    if (Capacitor.isNativePlatform()) {
      const perm = await Geolocation.requestPermissions()
      if (perm.location !== 'granted') return null
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 8000 })
      return { lat: pos.coords.latitude, lon: pos.coords.longitude }
    }
    return await new Promise(resolve => {
      if (!navigator.geolocation) { resolve(null); return }
      navigator.geolocation.getCurrentPosition(
        p  => resolve({ lat: p.coords.latitude, lon: p.coords.longitude }),
        () => resolve(null),
        { enableHighAccuracy: true, timeout: 8000 },
      )
    })
  } catch {
    return null
  }
}

const inputCls =
  'w-full bg-black/25 border border-white/[0.08] rounded-xl px-3.5 py-3 text-[15px] text-slate-100 ' +
  'placeholder:text-slate-600 outline-none focus:border-marea/50 focus:bg-black/35 transition-colors'

interface Props {
  onGuardar:  (c: Omit<Captura, 'id' | 'fecha'>) => void
  onCancelar: () => void
  especieInicial?: Especie
}

export function NuevaCapturaForm({ onGuardar, onCancelar, especieInicial }: Props) {
  const [query,      setQuery]      = useState('')
  const [especie,    setEspecie]    = useState<Especie | null>(especieInicial ?? null)
  const [libre,      setLibre]      = useState<string | null>(null)
  const [longitud,   setLongitud]   = useState('')
  const [peso,       setPeso]       = useState('')
  const [carnada,    setCarnada]    = useState<string | null>(null)
  const [liberado,   setLiberado]   = useState(false)
  const [notas,      setNotas]      = useState('')
  const [gpsPos,     setGpsPos]     = useState<{ lat: number; lon: number } | null>(null)
  const [gpsLoading, setGpsLoading] = useState(false)

  const mes = new Date().getMonth() + 1
  const lista = useMemo(() => {
    if (query.trim()) return buscarEspecies(query, 12)
    // Primero las que están en temporada
    return [...ESPECIES].sort((a, b) => Number(b.meses.includes(mes)) - Number(a.meses.includes(mes)))
  }, [query, mes])

  const nombreFinal = especie?.nombre ?? libre ?? ''
  const carnadasSugeridas = useMemo(() => {
    const prop = especie?.carnadas ?? []
    const base = CARNADAS.filter(c => !prop.some(p => p.toLowerCase().includes(c.toLowerCase())))
    return [...prop, ...base].slice(0, 12)
  }, [especie])

  function elegir(e: Especie) {
    setEspecie(e); setLibre(null); setQuery('')
  }

  async function handleGPS() {
    if (gpsPos) { setGpsPos(null); return }
    setGpsLoading(true)
    const pos = await obtenerPosicionActual()
    setGpsLoading(false)
    setGpsPos(pos)
  }

  function handleGuardar() {
    if (!nombreFinal.trim()) return
    const num = (s: string) => {
      const n = Number(s.replace(',', '.'))
      return s && Number.isFinite(n) && n > 0 ? n : undefined
    }
    onGuardar({
      especie:     nombreFinal.trim(),
      especieId:   especie?.id ?? especiePorNombre(nombreFinal)?.id,
      longitud_cm: num(longitud),
      peso_kg:     num(peso),
      carnada:     carnada ?? undefined,
      liberado:    liberado || undefined,
      notas:       notas.trim() || undefined,
      lat:         gpsPos?.lat,
      lon:         gpsPos?.lon,
    })
  }

  return (
    <Sheet
      onCerrar={onCancelar}
      z={200}
      titulo="Registrar captura"
      icono={<span className="w-8 h-8 rounded-xl bg-sol/15 text-sol flex items-center justify-center"><Icono n="pez" size={18} /></span>}
      pie={
        <div className="flex gap-3">
          <button onClick={onCancelar} className="flex-1 py-3.5 rounded-2xl text-sm font-semibold text-slate-400 border border-white/[0.08] press">
            Cancelar
          </button>
          <button
            onClick={handleGuardar}
            disabled={!nombreFinal.trim()}
            className="flex-[2] py-3.5 rounded-2xl text-[15px] font-bold btn-sol disabled:opacity-35 disabled:shadow-none press flex items-center justify-center gap-2"
          >
            <Icono n="check" size={17} stroke={2.6} />
            Guardar captura
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-5">

        {/* ── Especie ── */}
        <section className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <label className="label-caps">Especie</label>
            {nombreFinal && (
              <span className="text-[12px] font-bold text-sol flex items-center gap-1">
                <Icono n="check" size={13} stroke={2.6} /> {nombreFinal}
              </span>
            )}
          </div>
          <div className="relative">
            <Icono n="buscar" size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Buscar: dorado, pejerrey, corvina…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              className={`${inputCls} pl-10`}
            />
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5 pb-1 snap-x">
            {lista.map(e => {
              const sel = especie?.id === e.id
              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => elegir(e)}
                  className={`snap-start shrink-0 w-[92px] rounded-2xl overflow-hidden text-left press transition-shadow ${
                    sel ? 'ring-2 ring-sol shadow-[0_0_18px_-4px_rgba(245,184,46,0.7)]' : 'ring-1 ring-white/[0.07]'
                  }`}
                >
                  <FotoEspecie especie={e} className="h-[68px] w-full">
                    {e.meses.includes(mes) && (
                      <span className="absolute top-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
                    )}
                    {sel && (
                      <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-sol text-[#2A1703] flex items-center justify-center">
                        <Icono n="check" size={12} stroke={3} />
                      </span>
                    )}
                    <span className="absolute bottom-1.5 left-2 right-1.5 text-[11px] font-bold text-white leading-tight line-clamp-2 drop-shadow">
                      {e.nombre}
                    </span>
                  </FotoEspecie>
                </button>
              )
            })}
            {query.trim().length >= 2 && !especiePorNombre(query) && (
              <button
                type="button"
                onClick={() => { setLibre(query.trim()); setEspecie(null); setQuery('') }}
                className="snap-start shrink-0 w-[92px] h-[68px] rounded-2xl border border-dashed border-white/15 text-[11px] font-semibold text-slate-300 px-2 press"
              >
                Usar «{query.trim()}»
              </button>
            )}
          </div>
          <p className="text-[10.5px] text-slate-600 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> en temporada este mes
          </p>
        </section>

        {/* ── Medidas ── */}
        <section className="grid grid-cols-2 gap-3">
          <Medida label="Largo" unidad="cm" valor={longitud} onChange={setLongitud} placeholder="0" icono="regla" />
          <Medida label="Peso"  unidad="kg" valor={peso}     onChange={setPeso}     placeholder="0,0" icono="balanza" />
        </section>

        {/* ── Carnada ── */}
        <section className="flex flex-col gap-2">
          <label className="label-caps">Carnada / señuelo</label>
          <div className="flex flex-wrap gap-1.5">
            {carnadasSugeridas.map(c => {
              const sel = carnada === c
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCarnada(sel ? null : c)}
                  className={`px-3 py-1.5 rounded-full text-[12.5px] font-semibold border transition-colors press ${
                    sel
                      ? 'bg-sol/20 border-sol/60 text-amber-200'
                      : 'bg-white/[0.03] border-white/[0.08] text-slate-400'
                  }`}
                >
                  {c}
                </button>
              )
            })}
          </div>
        </section>

        {/* ── Devolución ── */}
        <button
          type="button"
          onClick={() => setLiberado(v => !v)}
          className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-colors ${
            liberado ? 'bg-emerald-400/10 border-emerald-400/40' : 'bg-white/[0.03] border-white/[0.07]'
          }`}
        >
          <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${liberado ? 'bg-emerald-400/20 text-emerald-300' : 'bg-white/[0.05] text-slate-500'}`}>
            <Icono n="hoja" size={18} />
          </span>
          <span className="flex-1">
            <span className={`block text-[14px] font-bold ${liberado ? 'text-emerald-200' : 'text-slate-300'}`}>Devuelto al agua</span>
            <span className="block text-[11.5px] text-slate-500">Pesca y devolución · suma XP extra</span>
          </span>
          <span className={`w-11 h-6 rounded-full p-0.5 transition-colors ${liberado ? 'bg-emerald-400' : 'bg-white/10'}`}>
            <span className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${liberado ? 'translate-x-5' : ''}`} />
          </span>
        </button>

        {/* ── Notas ── */}
        <section className="flex flex-col gap-2">
          <label className="label-caps">Notas</label>
          <textarea
            rows={2}
            placeholder="Profundidad, color del agua, cómo picó…"
            value={notas}
            onChange={e => setNotas(e.target.value)}
            className={`${inputCls} resize-none`}
          />
        </section>

        {/* ── Posición ── */}
        <section className="flex flex-col gap-2">
          <label className="label-caps">Posición</label>
          <button
            type="button"
            onClick={handleGPS}
            className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-sm font-semibold transition-colors ${
              gpsPos
                ? 'bg-marea/10 border-marea/40 text-teal-200'
                : 'bg-white/[0.03] border-white/[0.08] text-slate-400 hover:text-slate-200'
            }`}
          >
            {gpsLoading
              ? <span className="w-4 h-4 rounded-full border-2 border-marea border-t-transparent animate-spin shrink-0" />
              : <Icono n="gps" size={17} className="shrink-0" />}
            <span className="font-mono text-[13px]">
              {gpsPos
                ? `${gpsPos.lat.toFixed(4)}, ${gpsPos.lon.toFixed(4)}`
                : gpsLoading ? 'Obteniendo posición…' : 'Usar mi posición actual'}
            </span>
            {gpsPos && <span className="ml-auto text-slate-500 text-xs">quitar</span>}
          </button>
        </section>
      </div>
    </Sheet>
  )
}

function Medida({ label, unidad, valor, onChange, placeholder, icono }: {
  label: string; unidad: string; valor: string; onChange: (v: string) => void; placeholder: string
  icono: 'regla' | 'balanza'
}) {
  return (
    <div className="flex flex-col gap-2">
      <label className="label-caps flex items-center gap-1.5"><Icono n={icono} size={12} /> {label}</label>
      <div className="relative">
        <input
          type="text" inputMode="decimal" placeholder={placeholder}
          value={valor}
          onChange={e => onChange(e.target.value.replace(/[^\d.,]/g, ''))}
          className={`${inputCls} pr-11 font-mono text-[17px]`}
        />
        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[12px] font-bold text-slate-500">{unidad}</span>
      </div>
    </div>
  )
}
