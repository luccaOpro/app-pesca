import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { TIER_INFO, type LogroEstado } from '../lib/logros'
import { Icono } from './ui'

/** Medalla circular con anillo de progreso. */
export function Medalla({ logro, size = 64 }: { logro: LogroEstado; size?: number }) {
  const t   = TIER_INFO[logro.tier]
  const r   = size / 2 - 3
  const c   = 2 * Math.PI * r
  const on  = logro.desbloqueado
  const gid = `med-${logro.id}`

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="absolute inset-0">
        <defs>
          <radialGradient id={gid} cx="0.35" cy="0.25" r="0.9">
            <stop offset="0%"   stopColor={t.color} stopOpacity={on ? 0.55 : 0.08} />
            <stop offset="70%"  stopColor={t.color} stopOpacity={on ? 0.18 : 0.03} />
            <stop offset="100%" stopColor="#060D18" stopOpacity="0.9" />
          </radialGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill={`url(#${gid})`} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="3" />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={on ? t.color : `${t.color}99`} strokeWidth="3" strokeLinecap="round"
          strokeDasharray={`${c * logro.pct} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dasharray 0.8s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center"
           style={{ color: on ? t.color : 'rgba(148,163,184,0.45)', filter: on ? `drop-shadow(0 0 6px ${t.glow})` : undefined }}>
        <Icono n={logro.icono} size={size * 0.4} stroke={1.7} />
      </div>
      {!on && (
        <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#0B1928] border border-white/10 flex items-center justify-center text-slate-500">
          <Icono n="candado" size={10} stroke={2.2} />
        </div>
      )}
    </div>
  )
}

/** Aviso flotante al desbloquear logros. */
export function LogroToast({ logros, onCerrar }: { logros: LogroEstado[]; onCerrar: () => void }) {
  useEffect(() => {
    const t = setTimeout(onCerrar, 4200)
    return () => clearTimeout(t)
  }, [onCerrar])

  const l = logros[0]
  if (!l) return null
  const t = TIER_INFO[l.tier]

  return createPortal(
    <div className="fixed inset-x-0 z-[700] flex justify-center px-4 pointer-events-none"
         style={{ top: 'calc(var(--safe-top) + 0.75rem)' }}>
      <button
        type="button"
        onClick={onCerrar}
        className="pointer-events-auto w-full max-w-sm flex items-center gap-3 p-3 pr-4 rounded-2xl bg-[#0E1F38]/95 backdrop-blur-md animate-pop-in text-left"
        style={{ border: `1px solid ${t.color}66`, boxShadow: `0 16px 40px -12px rgba(0,0,0,0.7), 0 0 30px -8px ${t.glow}` }}
      >
        <Medalla logro={l} size={48} />
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-extrabold tracking-[0.18em] uppercase" style={{ color: t.color }}>
            ¡Logro desbloqueado! · {t.label}
          </p>
          <p className="text-[15px] font-bold text-slate-50 leading-tight truncate">{l.titulo}</p>
          <p className="text-[11.5px] text-slate-400 truncate">
            {logros.length > 1 ? `y ${logros.length - 1} más · ` : ''}+{t.xp} XP
          </p>
        </div>
      </button>
    </div>,
    document.body,
  )
}
