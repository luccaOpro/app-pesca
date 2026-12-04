import { useMemo, useState } from 'react'
import { ESPECIES, RAREZA_COLOR, RAREZA_LABEL, type Ambiente, type Especie } from '../../data/especies'
import type { Captura } from '../../lib/capturas'
import { especieDeCaptura } from '../../lib/capturas'
import { FotoEspecie } from '../../components/FotoEspecie'
import { Icono } from '../../components/ui'

type Filtro = 'todas' | Ambiente | 'temporada'

const FILTROS: { id: Filtro; label: string }[] = [
  { id: 'todas',     label: 'Todas' },
  { id: 'temporada', label: 'En temporada' },
  { id: 'rio',       label: 'Río y Delta' },
  { id: 'laguna',    label: 'Lagunas' },
  { id: 'mar',       label: 'Costa' },
]

export function EspeciesTab({ capturas, onAbrir }: { capturas: Captura[]; onAbrir: (e: Especie) => void }) {
  const [filtro, setFiltro] = useState<Filtro>('todas')
  const mes = new Date().getMonth() + 1

  const conteo = useMemo(() => {
    const m = new Map<string, number>()
    for (const c of capturas) {
      const e = especieDeCaptura(c)
      if (e) m.set(e.id, (m.get(e.id) ?? 0) + 1)
    }
    return m
  }, [capturas])

  const lista = useMemo(() => ESPECIES.filter(e =>
    filtro === 'todas' ? true
    : filtro === 'temporada' ? e.meses.includes(mes)
    : e.ambientes.includes(filtro)), [filtro, mes])

  const pescadas = conteo.size
  const pct = pescadas / ESPECIES.length

  return (
    <div className="flex flex-col gap-4 animate-rise">
      {/* Progreso del fichero */}
      <div className="card-glass rounded-3xl p-4 flex items-center gap-4">
        <div className="relative w-16 h-16 shrink-0">
          <svg viewBox="0 0 64 64" className="w-16 h-16 -rotate-90">
            <circle cx="32" cy="32" r="27" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="6" />
            <circle cx="32" cy="32" r="27" fill="none" stroke="url(#fich)" strokeWidth="6" strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 27 * pct} ${2 * Math.PI * 27}`} />
            <defs>
              <linearGradient id="fich" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1BE3CF" /><stop offset="100%" stopColor="#00967F" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[15px] font-extrabold text-slate-50">{Math.round(pct * 100)}%</span>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="label-caps">Fichero de especies</p>
          <p className="text-[19px] font-extrabold text-slate-50 leading-tight mt-0.5">
            {pescadas} <span className="text-slate-500 font-bold">de {ESPECIES.length}</span>
          </p>
          <p className="text-[11.5px] text-slate-500 leading-snug">Río de la Plata, Delta, Paraná, lagunas y costa bonaerense</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4">
        {FILTROS.map(f => {
          const sel = f.id === filtro
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFiltro(f.id)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-[12.5px] font-bold border transition-colors press ${
                sel ? 'bg-marea/15 border-marea/50 text-teal-200' : 'bg-white/[0.03] border-white/[0.07] text-slate-400'
              }`}
            >
              {f.label}
            </button>
          )
        })}
      </div>

      {/* Grilla */}
      <div className="grid grid-cols-2 gap-2.5">
        {lista.map((e, i) => {
          const n = conteo.get(e.id) ?? 0
          const rc = RAREZA_COLOR[e.rareza]
          return (
            <button
              key={e.id}
              type="button"
              onClick={() => onAbrir(e)}
              className="rounded-2xl overflow-hidden text-left press animate-rise"
              style={{
                animationDelay: `${Math.min(i, 10) * 35}ms`,
                boxShadow: n > 0 ? '0 0 0 1.5px rgba(245,184,46,0.55), 0 10px 24px -14px rgba(245,184,46,0.6)' : '0 0 0 1px rgba(255,255,255,0.07)',
              }}
            >
              <FotoEspecie especie={e} className="h-[150px] w-full">
                <div className="absolute top-2 left-2 right-2 flex items-start justify-between">
                  <span className="text-[8.5px] font-extrabold tracking-[0.14em] uppercase px-1.5 py-0.5 rounded-full backdrop-blur-sm"
                        style={{ color: rc, background: 'rgba(6,13,24,0.55)', border: `1px solid ${rc}55` }}>
                    {RAREZA_LABEL[e.rareza]}
                  </span>
                  {n > 0 && (
                    <span className="flex items-center gap-0.5 text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-sol text-[#2A1703]">
                      <Icono n="check" size={10} stroke={3.2} /> {n}
                    </span>
                  )}
                </div>
                <div className="absolute left-2.5 right-2.5 bottom-2.5">
                  <p className="text-[15px] font-extrabold text-white leading-tight drop-shadow">{e.nombre}</p>
                  <p className="text-[10px] italic text-slate-300/80 truncate">{e.cientifico}</p>
                  {e.meses.includes(mes) && (
                    <p className="text-[9.5px] font-bold text-emerald-300 mt-0.5 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> En temporada
                    </p>
                  )}
                </div>
              </FotoEspecie>
            </button>
          )
        })}
      </div>

      <p className="text-[10px] text-slate-600 text-center leading-snug px-4">
        Fotos de la comunidad de iNaturalist con licencia Creative Commons (crédito en cada ficha).
      </p>
    </div>
  )
}
