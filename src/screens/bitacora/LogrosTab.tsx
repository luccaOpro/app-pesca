import { useMemo, useState } from 'react'
import type { Captura } from '../../lib/capturas'
import { especieDeCaptura } from '../../lib/capturas'
import {
  RANGOS, TIER_INFO, rankingPiezas, recordsPorEspecie,
  type LogroEstado, type Nivel,
} from '../../lib/logros'
import type { Especie } from '../../data/especies'
import { FotoEspecie } from '../../components/FotoEspecie'
import { Medalla } from '../../components/Medalla'
import { Icono, Segmentado } from '../../components/ui'

type Vista = 'logros' | 'ranking'

interface Props {
  capturas: Captura[]
  logros:   LogroEstado[]
  nivel:    Nivel
  nuevos:   Set<string>
  onAbrirEspecie: (e: Especie) => void
}

export function LogrosTab({ capturas, logros, nivel, nuevos, onAbrirEspecie }: Props) {
  const [vista, setVista] = useState<Vista>('logros')
  const desbloqueados = logros.filter(l => l.desbloqueado).length

  return (
    <div className="flex flex-col gap-4 animate-rise">
      <NivelCard nivel={nivel} desbloqueados={desbloqueados} total={logros.length} />

      <Segmentado<Vista>
        acento="#F5B82E"
        activo={vista}
        onChange={setVista}
        items={[
          { id: 'logros',  label: 'Logros',  icono: <Icono n="medalla" size={15} /> },
          { id: 'ranking', label: 'Ranking', icono: <Icono n="trofeo" size={15} /> },
        ]}
      />

      {vista === 'logros'
        ? <GrillaLogros logros={logros} nuevos={nuevos} />
        : <Ranking capturas={capturas} onAbrirEspecie={onAbrirEspecie} />}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  Nivel
// ─────────────────────────────────────────────────────────────

function NivelCard({ nivel, desbloqueados, total }: { nivel: Nivel; desbloqueados: number; total: number }) {
  return (
    <div className="rounded-3xl p-4 relative overflow-hidden border border-white/[0.08]"
         style={{ background: 'radial-gradient(120% 120% at 100% 0%, rgba(245,184,46,0.20) 0%, transparent 55%), linear-gradient(160deg, #13325A 0%, #0B1F3A 60%, #08172A 100%)' }}>
      <svg className="absolute right-0 bottom-0 opacity-[0.07] pointer-events-none" width="180" height="110" viewBox="0 0 200 124">
        <path d="M28 62 C 52 30, 118 26, 158 52 L 186 36 L 178 62 L 186 88 L 158 72 C 118 98, 52 94, 28 62 Z" fill="#fff" />
      </svg>

      <div className="flex items-center gap-4 relative">
        {/* Emblema */}
        <div className="relative w-[74px] h-[74px] shrink-0">
          <svg viewBox="0 0 74 74" className="absolute inset-0">
            <defs>
              <linearGradient id="emb" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FCD34D" />
                <stop offset="100%" stopColor="#D97706" />
              </linearGradient>
            </defs>
            <path d="M37 3 L66 18 V44 C66 58 52 68 37 72 C22 68 8 58 8 44 V18 Z" fill="url(#emb)" />
            <path d="M37 8 L61 21 V44 C61 55 50 63 37 67 C24 63 13 55 13 44 V21 Z" fill="#0B1F3A" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center pt-0.5">
            <span className="text-[9px] font-extrabold tracking-[0.18em] text-amber-300/80">NIVEL</span>
            <span className="text-[28px] font-extrabold text-amber-200 leading-none">{nivel.nivel}</span>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <p className="label-caps !text-amber-300/70">Tu rango</p>
          <p className="text-[24px] font-extrabold text-white leading-tight tracking-tight">{nivel.rango}</p>
          <p className="text-[12px] text-slate-400 mt-0.5">
            <span className="font-mono text-slate-200">{nivel.xp}</span> XP · {desbloqueados}/{total} logros
          </p>
        </div>
      </div>

      <div className="mt-4 relative">
        <div className="h-2.5 rounded-full bg-black/30 overflow-hidden border border-white/[0.06]">
          <div className="h-full rounded-full transition-all duration-700"
               style={{ width: `${Math.max(3, nivel.pct * 100)}%`, background: 'var(--grad-sol)', boxShadow: '0 0 12px rgba(245,184,46,0.6)' }} />
        </div>
        <div className="flex justify-between mt-1.5 text-[10.5px] font-semibold">
          <span className="text-slate-500">{nivel.rango}</span>
          {nivel.siguiente
            ? <span className="text-slate-400">{nivel.xpHasta! - nivel.xp} XP para <span className="text-amber-200">{nivel.siguiente}</span></span>
            : <span className="text-amber-200">¡Rango máximo!</span>}
        </div>
      </div>

      {/* Escalera de rangos */}
      <div className="mt-3 flex gap-1 relative">
        {RANGOS.map((r, i) => (
          <div key={r.nombre} className="flex-1 h-1 rounded-full"
               style={{ background: i < nivel.nivel ? '#F5B82E' : 'rgba(255,255,255,0.08)' }} />
        ))}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  Grilla de logros
// ─────────────────────────────────────────────────────────────

function GrillaLogros({ logros, nuevos }: { logros: LogroEstado[]; nuevos: Set<string> }) {
  const orden = useMemo(() => [...logros].sort((a, b) =>
    Number(b.desbloqueado) - Number(a.desbloqueado) || b.pct - a.pct), [logros])

  return (
    <div className="grid grid-cols-2 gap-2.5">
      {orden.map((l, i) => {
        const t = TIER_INFO[l.tier]
        const esNuevo = nuevos.has(l.id)
        return (
          <div
            key={l.id}
            className={`relative rounded-2xl p-3 flex flex-col items-center text-center gap-2 border animate-rise ${
              l.desbloqueado ? 'bg-white/[0.04]' : 'bg-black/15 border-white/[0.05]'
            }`}
            style={{
              animationDelay: `${Math.min(i, 12) * 30}ms`,
              ...(l.desbloqueado ? { borderColor: `${t.color}40`, boxShadow: `inset 0 1px 0 ${t.color}22` } : {}),
            }}
          >
            {esNuevo && (
              <span className="absolute top-2 right-2 text-[8.5px] font-extrabold tracking-[0.14em] px-1.5 py-0.5 rounded-full bg-sol text-[#2A1703]">
                NUEVO
              </span>
            )}
            <Medalla logro={l} size={58} />
            <div className="min-w-0 w-full">
              <p className={`text-[13px] font-bold leading-tight ${l.desbloqueado ? 'text-slate-50' : 'text-slate-400'}`}>{l.titulo}</p>
              <p className="text-[10.5px] text-slate-500 leading-snug mt-0.5 min-h-[2.4em]">{l.descripcion}</p>
            </div>
            {l.desbloqueado ? (
              <span className="text-[9.5px] font-extrabold tracking-[0.14em] uppercase" style={{ color: t.color }}>
                {t.label} · +{t.xp} XP
              </span>
            ) : (
              <div className="w-full">
                <div className="h-1 rounded-full bg-white/[0.06] overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${l.pct * 100}%`, background: t.color, opacity: 0.7 }} />
                </div>
                <p className="text-[10px] font-mono text-slate-500 mt-1">
                  {formatoProgreso(l.actual)} / {l.meta}
                </p>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function formatoProgreso(v: number): string {
  return Number.isInteger(v) ? String(v) : v.toFixed(1)
}

// ─────────────────────────────────────────────────────────────
//  Ranking (clasificación de piezas) + récords por especie
// ─────────────────────────────────────────────────────────────

const PODIO = [
  { color: '#F5B82E', alto: 'h-24', orden: 'order-2', etiqueta: '1°' },
  { color: '#C8D3DE', alto: 'h-16', orden: 'order-1', etiqueta: '2°' },
  { color: '#D08C5B', alto: 'h-12', orden: 'order-3', etiqueta: '3°' },
]

function Ranking({ capturas, onAbrirEspecie }: { capturas: Captura[]; onAbrirEspecie: (e: Especie) => void }) {
  const top     = useMemo(() => rankingPiezas(capturas, 10), [capturas])
  const records = useMemo(() => recordsPorEspecie(capturas), [capturas])

  if (top.length === 0) {
    return (
      <div className="card-glass rounded-2xl p-5 text-center">
        <Icono n="regla" size={28} className="text-slate-600 mx-auto" />
        <p className="text-[14px] font-bold text-slate-300 mt-2">Todavía no hay piezas medidas</p>
        <p className="text-[12px] text-slate-500 mt-1">Cargá el largo o el peso de tus capturas para armar tu ranking personal.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Podio */}
      <div className="card-glass rounded-3xl px-3 pt-4 pb-0 overflow-hidden">
        <p className="label-caps text-center mb-3">Tus mejores piezas</p>
        <div className="flex items-end gap-2">
          {PODIO.map((p, i) => {
            const c = top[i]
            const esp = c ? especieDeCaptura(c) : undefined
            return (
              <div key={i} className={`flex-1 flex flex-col items-center ${p.orden}`}>
                {c ? (
                  <>
                    <button
                      type="button"
                      onClick={() => esp && onAbrirEspecie(esp)}
                      className="w-[68px] h-[68px] rounded-full overflow-hidden press"
                      style={{ boxShadow: `0 0 0 2.5px ${p.color}, 0 8px 20px -6px ${p.color}88` }}
                    >
                      {esp
                        ? <FotoEspecie especie={esp} className="w-full h-full" sinFundido />
                        : <div className="w-full h-full bg-white/5 flex items-center justify-center text-slate-500"><Icono n="pez" size={26} /></div>}
                    </button>
                    <p className="text-[12px] font-bold text-slate-100 mt-2 truncate max-w-full px-1">{esp?.nombre ?? c.especie}</p>
                    <p className="text-[12px] font-mono font-bold" style={{ color: p.color }}>
                      {c.longitud_cm ? `${c.longitud_cm} cm` : `${c.peso_kg} kg`}
                    </p>
                  </>
                ) : <div className="h-[100px]" />}
                <div className={`w-full ${p.alto} mt-2 rounded-t-xl flex items-start justify-center pt-1.5`}
                     style={{ background: `linear-gradient(180deg, ${p.color}40, ${p.color}0A)`, borderTop: `2px solid ${p.color}` }}>
                  <span className="text-[15px] font-extrabold" style={{ color: p.color }}>{p.etiqueta}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Resto del top 10 */}
      {top.length > 3 && (
        <div className="card-glass rounded-2xl divide-y divide-white/[0.05]">
          {top.slice(3).map((c, i) => {
            const esp = especieDeCaptura(c)
            return (
              <div key={c.id} className="flex items-center gap-3 px-3.5 py-2.5">
                <span className="w-6 text-[13px] font-extrabold text-slate-500 font-mono">{i + 4}</span>
                <span className="flex-1 text-[13.5px] font-semibold text-slate-200 truncate">{esp?.nombre ?? c.especie}</span>
                <span className="text-[11px] text-slate-500">
                  {new Date(c.fecha).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })}
                </span>
                <span className="text-[13px] font-mono font-bold text-slate-100 w-16 text-right">
                  {c.longitud_cm ? `${c.longitud_cm} cm` : `${c.peso_kg} kg`}
                </span>
              </div>
            )
          })}
        </div>
      )}

      {/* Récords por especie */}
      <div className="flex flex-col gap-2">
        <p className="label-caps px-1">Récords por especie</p>
        <div className="card-glass rounded-2xl divide-y divide-white/[0.05]">
          {records.map(r => (
            <button
              key={r.nombre}
              type="button"
              disabled={!r.especie}
              onClick={() => r.especie && onAbrirEspecie(r.especie)}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-left"
            >
              <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0">
                {r.especie
                  ? <FotoEspecie especie={r.especie} className="w-full h-full" sinFundido />
                  : <div className="w-full h-full bg-white/5 flex items-center justify-center text-slate-500"><Icono n="pez" size={18} /></div>}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13.5px] font-bold text-slate-100 truncate">{r.nombre}</p>
                <p className="text-[11px] text-slate-500">{r.cantidad} {r.cantidad === 1 ? 'captura' : 'capturas'}</p>
              </div>
              <div className="text-right">
                <p className="text-[13px] font-mono font-bold text-amber-200">
                  {r.mejor?.longitud_cm ? `${r.mejor.longitud_cm} cm` : r.mejor?.peso_kg ? `${r.mejor.peso_kg} kg` : '—'}
                </p>
                {r.mejor?.longitud_cm && r.mejor?.peso_kg ? (
                  <p className="text-[10.5px] font-mono text-slate-500">{r.mejor.peso_kg} kg</p>
                ) : null}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
