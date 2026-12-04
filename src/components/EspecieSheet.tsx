import { AMBIENTE_LABEL, RAREZA_COLOR, RAREZA_LABEL, type Especie } from '../data/especies'
import type { Captura } from '../lib/capturas'
import { CreditoFoto, FotoEspecie } from './FotoEspecie'
import { BotonCerrar, Icono, Sheet } from './ui'

const MESES = ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']

interface Props {
  especie:   Especie
  /** Capturas propias de esta especie (para mostrar récord y conteo) */
  capturas?: Captura[]
  onCerrar:  () => void
  onRegistrar?: (e: Especie) => void
}

export function EspecieSheet({ especie, capturas = [], onCerrar, onRegistrar }: Props) {
  const mesActual = new Date().getMonth() + 1
  const enTemporada = especie.meses.includes(mesActual)
  const record = [...capturas].sort((a, b) =>
    (b.longitud_cm ?? 0) - (a.longitud_cm ?? 0) || (b.peso_kg ?? 0) - (a.peso_kg ?? 0))[0]
  const rc = RAREZA_COLOR[especie.rareza]

  return (
    <Sheet onCerrar={onCerrar} z={450} maxH="92vh" sinPadding
      pie={onRegistrar && (
        <button
          type="button"
          onClick={() => onRegistrar(especie)}
          className="w-full py-3.5 rounded-2xl text-[15px] font-bold btn-sol press flex items-center justify-center gap-2"
        >
          <Icono n="mas" size={17} stroke={2.4} />
          Registrar {especie.nombre.toLowerCase()}
        </button>
      )}
    >
      {/* Hero */}
      <FotoEspecie especie={especie} calidad="hd" className="h-64 w-full">
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/50 to-transparent" />
        <div className="absolute top-3 inset-x-0 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-white/40" />
        </div>
        <BotonCerrar onClick={onCerrar} className="absolute top-4 right-4 bg-black/40 backdrop-blur-sm" />
        <div className="absolute left-5 right-5 bottom-4">
          <div className="flex items-center gap-1.5 mb-1.5">
            <span className="text-[9.5px] font-extrabold tracking-[0.16em] uppercase px-2 py-0.5 rounded-full"
                  style={{ color: rc, background: `${rc}22`, border: `1px solid ${rc}55` }}>
              {RAREZA_LABEL[especie.rareza]}
            </span>
            {enTemporada && (
              <span className="text-[9.5px] font-extrabold tracking-[0.16em] uppercase px-2 py-0.5 rounded-full text-emerald-300 bg-emerald-400/15 border border-emerald-400/40">
                En temporada
              </span>
            )}
          </div>
          <h2 className="text-[28px] font-extrabold text-white leading-none tracking-tight drop-shadow">{especie.nombre}</h2>
          <p className="text-[13px] italic text-slate-300/90 mt-1">{especie.cientifico}</p>
        </div>
      </FotoEspecie>

      <div className="px-5 pt-4 pb-5 flex flex-col gap-4">
        <p className="text-[14px] text-slate-300 leading-relaxed">{especie.descripcion}</p>

        {/* Tu registro */}
        {capturas.length > 0 && (
          <div className="rounded-2xl p-3.5 flex items-center gap-3 border border-sol/30 bg-sol/10">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sol bg-sol/15 shrink-0">
              <Icono n="trofeo" size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="label-caps !text-amber-300/80">Tu registro</p>
              <p className="text-[13.5px] text-slate-200 font-semibold">
                {capturas.length} {capturas.length === 1 ? 'captura' : 'capturas'}
                {record?.longitud_cm ? ` · récord ${record.longitud_cm} cm` : ''}
                {record?.peso_kg ? ` · ${record.peso_kg} kg` : ''}
              </p>
            </div>
          </div>
        )}

        {/* Datos */}
        <div className="grid grid-cols-2 gap-2">
          <Dato icono="regla" label="Tamaño habitual" valor={especie.tamano} />
          <Dato icono="olas"  label="Ambiente" valor={especie.ambientes.map(a => AMBIENTE_LABEL[a]).join(' · ')} />
          <Dato icono="pin"   label="Dónde" valor={especie.zona} full />
        </div>

        {/* Calendario */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="label-caps">Temporada</p>
            <p className="text-[11.5px] text-slate-400 font-semibold">{especie.temporada}</p>
          </div>
          <div className="grid grid-cols-12 gap-1">
            {MESES.map((m, i) => {
              const on  = especie.meses.includes(i + 1)
              const hoy = i + 1 === mesActual
              return (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className={`w-full h-7 rounded-md ${hoy ? 'ring-1 ring-white/60' : ''}`}
                       style={{ background: on ? 'linear-gradient(180deg,#1BE3CF,#00967F)' : 'rgba(255,255,255,0.05)' }} />
                  <span className={`text-[9.5px] font-bold ${hoy ? 'text-slate-100' : 'text-slate-600'}`}>{m}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Carnadas */}
        <div>
          <p className="label-caps mb-2">Carnadas y señuelos</p>
          <div className="flex flex-wrap gap-1.5">
            {especie.carnadas.map(c => (
              <span key={c} className="px-2.5 py-1 rounded-full text-[12px] font-semibold text-amber-200 bg-amber-400/10 border border-amber-400/25">
                {c}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-3.5">
          <p className="label-caps mb-1">Técnica</p>
          <p className="text-[13px] text-slate-300 leading-relaxed">{especie.tecnica}</p>
        </div>

        {especie.nota && (
          <div className="rounded-2xl p-3.5 flex gap-2.5 bg-emerald-400/[0.07] border border-emerald-400/25">
            <Icono n="hoja" size={17} className="text-emerald-300 shrink-0 mt-0.5" />
            <p className="text-[12.5px] text-emerald-100/90 leading-relaxed">{especie.nota}</p>
          </div>
        )}

        <div className="flex flex-col gap-1 pt-1">
          <CreditoFoto especie={especie} />
          <p className="text-[10px] text-slate-600 leading-snug">
            Datos orientativos. Consultá tallas mínimas, vedas y cupos vigentes en tu provincia.
          </p>
        </div>
      </div>
    </Sheet>
  )
}

function Dato({ icono, label, valor, full }: { icono: 'regla' | 'olas' | 'pin'; label: string; valor: string; full?: boolean }) {
  return (
    <div className={`rounded-2xl bg-white/[0.03] border border-white/[0.06] p-3 flex gap-2.5 ${full ? 'col-span-2' : ''}`}>
      <Icono n={icono} size={16} className="text-marea shrink-0 mt-0.5" />
      <div className="min-w-0">
        <p className="label-caps !text-[9.5px]">{label}</p>
        <p className="text-[12.5px] text-slate-200 font-semibold leading-snug mt-0.5">{valor}</p>
      </div>
    </div>
  )
}
