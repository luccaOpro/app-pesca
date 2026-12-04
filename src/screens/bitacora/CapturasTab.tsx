import { useMemo, useState } from 'react'
import { especieDeCaptura, statsCapturas, type Captura } from '../../lib/capturas'
import { idsRecordPersonal } from '../../lib/logros'
import type { Especie } from '../../data/especies'
import { FotoEspecie } from '../../components/FotoEspecie'
import { EstadoVacio, Icono } from '../../components/ui'

interface Props {
  capturas:   Captura[]
  onEliminar: (id: string) => void
  onAbrirEspecie: (e: Especie) => void
}

function mesLabel(ts: number): string {
  const s = new Date(ts).toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export function CapturasTab({ capturas, onEliminar, onAbrirEspecie }: Props) {
  const stats   = useMemo(() => statsCapturas(capturas), [capturas])
  const records = useMemo(() => idsRecordPersonal(capturas), [capturas])
  const grupos  = useMemo(() => {
    const g: { mes: string; items: Captura[] }[] = []
    for (const c of capturas) {
      const m = mesLabel(c.fecha)
      const last = g.at(-1)
      if (last && last.mes === m) last.items.push(c)
      else g.push({ mes: m, items: [c] })
    }
    return g
  }, [capturas])

  if (capturas.length === 0) {
    return (
      <EstadoVacio
        icono="pez" color="#F5B82E"
        titulo="Tu bitácora está vacía"
        texto="Registrá cada pez que sacás: especie, medida y carnada. Cada captura suma experiencia y desbloquea logros."
      />
    )
  }

  return (
    <div className="flex flex-col gap-4 animate-rise">
      {/* Resumen */}
      <div className="card-glass rounded-3xl p-4 relative overflow-hidden">
        <div className="absolute -right-10 -top-12 w-40 h-40 rounded-full bg-sol/10 blur-2xl pointer-events-none" />
        <div className="grid grid-cols-3 gap-2 relative">
          <Metrica valor={stats.total} label="Capturas" color="#F5B82E" />
          <Metrica valor={stats.totalEspecies} label="Especies" color="#00D1BD" />
          <Metrica
            valor={stats.mayorPez?.longitud_cm ?? '—'}
            unidad={stats.mayorPez?.longitud_cm ? 'cm' : undefined}
            label="Mayor pieza" color="#E2EDF8"
          />
        </div>
        {stats.especies.length > 0 && (
          <div className="mt-3.5 pt-3 border-t border-white/[0.06] flex flex-col gap-1.5 relative">
            {stats.especies.map(e => (
              <div key={e.nombre} className="flex items-center gap-2.5">
                <span className="text-[12px] text-slate-300 font-semibold w-28 truncate">{e.nombre}</span>
                <div className="flex-1 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${(e.count / stats.especies[0].count) * 100}%`, background: 'var(--grad-sol)' }} />
                </div>
                <span className="text-[11px] font-mono text-slate-400 w-6 text-right">{e.count}</span>
              </div>
            ))}
            {stats.liberadas > 0 && (
              <p className="text-[11px] text-emerald-300/80 mt-1 flex items-center gap-1.5">
                <Icono n="hoja" size={12} /> {stats.liberadas} {stats.liberadas === 1 ? 'pez devuelto' : 'peces devueltos'} al agua
              </p>
            )}
          </div>
        )}
      </div>

      {grupos.map(g => (
        <section key={g.mes} className="flex flex-col gap-2">
          <p className="label-caps px-1">{g.mes}</p>
          {g.items.map(c => (
            <CapturaCard key={c.id} captura={c} record={records.has(c.id)}
                         onEliminar={() => onEliminar(c.id)} onAbrirEspecie={onAbrirEspecie} />
          ))}
        </section>
      ))}
    </div>
  )
}

function Metrica({ valor, unidad, label, color }: { valor: number | string; unidad?: string; label: string; color: string }) {
  return (
    <div className="flex flex-col items-center">
      <p className="text-[26px] font-extrabold leading-none tracking-tight" style={{ color }}>
        {valor}{unidad && <span className="text-[12px] text-slate-500 font-semibold ml-0.5">{unidad}</span>}
      </p>
      <p className="label-caps !text-[9px] mt-1.5">{label}</p>
    </div>
  )
}

function CapturaCard({ captura, record, onEliminar, onAbrirEspecie }: {
  captura: Captura; record: boolean; onEliminar: () => void; onAbrirEspecie: (e: Especie) => void
}) {
  const [confirmar, setConfirmar] = useState(false)
  const esp = especieDeCaptura(captura)
  const fecha = new Date(captura.fecha)
  const dia = fecha.toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '')
  const hora = fecha.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })

  return (
    <div className={`card-glass rounded-2xl p-2.5 pr-3 flex gap-3 ${record ? 'border-sol/40!' : ''}`}>
      <button
        type="button"
        onClick={() => esp && onAbrirEspecie(esp)}
        className="shrink-0 w-[74px] h-[74px] rounded-xl overflow-hidden press"
        disabled={!esp}
      >
        {esp ? (
          <FotoEspecie especie={esp} className="w-full h-full" sinFundido />
        ) : (
          <div className="w-full h-full bg-sol/10 text-sol flex items-center justify-center">
            <Icono n="pez" size={28} />
          </div>
        )}
      </button>

      <div className="flex-1 min-w-0 py-0.5">
        <div className="flex items-start gap-2">
          <p className="text-[15px] font-bold text-slate-50 truncate flex-1">{esp?.nombre ?? captura.especie}</p>
          {confirmar ? (
            <div className="flex items-center gap-1 shrink-0 animate-fade-in">
              <button onClick={() => setConfirmar(false)} className="text-[11px] font-semibold text-slate-400 px-2 py-1 rounded-lg bg-white/[0.05]">No</button>
              <button onClick={onEliminar} className="text-[11px] font-bold text-white px-2 py-1 rounded-lg bg-red-500/80">Borrar</button>
            </div>
          ) : (
            <button onClick={() => setConfirmar(true)} className="text-slate-600 hover:text-red-400 transition-colors -mt-0.5 p-1 shrink-0" aria-label="Eliminar captura">
              <Icono n="basura" size={15} />
            </button>
          )}
        </div>
        <p className="text-[11.5px] text-slate-500 -mt-0.5">{dia} · {hora}</p>

        <div className="flex flex-wrap items-center gap-1.5 mt-2">
          {record && <Chip color="#F5B82E" icono="trofeo">Récord</Chip>}
          {captura.longitud_cm != null && <Chip>{captura.longitud_cm} cm</Chip>}
          {captura.peso_kg != null && <Chip>{captura.peso_kg} kg</Chip>}
          {captura.carnada && <Chip icono="carnada">{captura.carnada}</Chip>}
          {captura.liberado && <Chip color="#34D399" icono="hoja">Devuelto</Chip>}
          {captura.lat != null && <Chip icono="pin" color="#00D1BD">GPS</Chip>}
        </div>
        {captura.notas && (
          <p className="text-[11.5px] text-slate-400 mt-1.5 leading-snug line-clamp-2">“{captura.notas}”</p>
        )}
      </div>
    </div>
  )
}

function Chip({ children, color, icono }: { children: React.ReactNode; color?: string; icono?: 'trofeo' | 'hoja' | 'pin' | 'carnada' }) {
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold font-mono"
      style={color
        ? { color, background: `${color}1A`, border: `1px solid ${color}40` }
        : { color: '#CBD5E1', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)' }}
    >
      {icono && <Icono n={icono} size={11} stroke={2.2} />}
      {children}
    </span>
  )
}
