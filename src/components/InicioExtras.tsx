import { useMemo } from 'react'
import { especiesEnTemporada, type Especie } from '../data/especies'
import type { Nivel } from '../lib/logros'
import { FotoEspecie } from './FotoEspecie'
import { Icono } from './ui'

const ORDEN_RAREZA: Record<Especie['rareza'], number> = { trofeo: 0, buscada: 1, comun: 2 }

/** Carrusel de especies con mejor pique este mes. */
export function TemporadaCard({ onAbrir, onVerTodas }: { onAbrir: (e: Especie) => void; onVerTodas: () => void }) {
  const mes = new Date().getMonth() + 1
  const nombreMes = new Date().toLocaleDateString('es-AR', { month: 'long' })
  const lista = useMemo(() =>
    especiesEnTemporada(mes)
      // Primero las que tienen temporada marcada (no "todo el año"), luego por rareza
      .sort((a, b) =>
        Number(a.meses.length === 12) - Number(b.meses.length === 12) ||
        ORDEN_RAREZA[a.rareza] - ORDEN_RAREZA[b.rareza])
      .slice(0, 10), [mes])

  if (lista.length === 0) return null

  return (
    <section className="card-glass rounded-3xl pt-4 pb-4 overflow-hidden">
      <div className="flex items-center justify-between px-4 mb-3">
        <h2 className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg flex items-center justify-center text-emerald-300 bg-emerald-400/10">
            <Icono n="pez" size={15} />
          </span>
          <span className="label-caps">Pican en {nombreMes}</span>
        </h2>
        <button type="button" onClick={onVerTodas} className="text-[11px] font-bold text-slate-400 flex items-center gap-0.5 press">
          Fichero <Icono n="flecha" size={12} stroke={2.4} />
        </button>
      </div>
      <div className="flex gap-2.5 overflow-x-auto no-scrollbar px-4 snap-x">
        {lista.map(e => (
          <button
            key={e.id}
            type="button"
            onClick={() => onAbrir(e)}
            className="snap-start shrink-0 w-[128px] rounded-2xl overflow-hidden ring-1 ring-white/[0.08] text-left press"
          >
            <FotoEspecie especie={e} className="h-[150px] w-full">
              {e.rareza === 'trofeo' && (
                <span className="absolute top-2 left-2 text-[8.5px] font-extrabold tracking-[0.14em] uppercase px-1.5 py-0.5 rounded-full text-sol bg-black/50 border border-sol/40 backdrop-blur-sm">
                  Trofeo
                </span>
              )}
              <div className="absolute left-2.5 right-2 bottom-2.5">
                <p className="text-[14px] font-extrabold text-white leading-tight drop-shadow">{e.nombre}</p>
                <p className="text-[10px] text-slate-300/80 truncate">{e.carnadas.slice(0, 2).join(' · ')}</p>
              </div>
            </FotoEspecie>
          </button>
        ))}
      </div>
    </section>
  )
}

/** Franja compacta con el nivel del pescador. */
export function NivelMini({ nivel, logrosNuevos, onClick }: { nivel: Nivel; logrosNuevos: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="card-glass rounded-2xl px-3.5 py-3 flex items-center gap-3 text-left press"
    >
      <div className="relative w-10 h-10 shrink-0">
        <svg viewBox="0 0 40 40" className="absolute inset-0">
          <defs>
            <linearGradient id="nm" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FCD34D" /><stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <path d="M20 1.5 L36 9.5 V23.5 C36 31.5 28.5 36.5 20 38.5 C11.5 36.5 4 31.5 4 23.5 V9.5 Z" fill="url(#nm)" />
          <path d="M20 4.5 L33 11 V23.5 C33 29.5 27 33.5 20 35.5 C13 33.5 7 29.5 7 23.5 V11 Z" fill="#0B1F3A" />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-[15px] font-extrabold text-amber-200">{nivel.nivel}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <p className="text-[14.5px] font-bold text-slate-50">{nivel.rango}</p>
          <p className="text-[11px] font-mono text-slate-500">{nivel.xp} XP</p>
        </div>
        <div className="h-1.5 mt-1.5 rounded-full bg-white/[0.06] overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${Math.max(3, nivel.pct * 100)}%`, background: 'var(--grad-sol)' }} />
        </div>
      </div>
      {logrosNuevos ? (
        <span className="text-[9.5px] font-extrabold tracking-[0.12em] px-2 py-1 rounded-full bg-sol text-[#2A1703] shrink-0">
          ¡LOGRO!
        </span>
      ) : (
        <Icono n="flecha" size={16} className="text-slate-500 shrink-0" />
      )}
    </button>
  )
}
