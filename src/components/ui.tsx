import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

// ─────────────────────────────────────────────────────────────
//  Bottom sheet común (portal + animación + cierre al tocar afuera)
// ─────────────────────────────────────────────────────────────

interface SheetProps {
  onCerrar:   () => void
  children:   ReactNode
  /** Título + icono en la cabecera fija (opcional) */
  titulo?:    ReactNode
  icono?:     ReactNode
  /** Pie fijo (botones) */
  pie?:       ReactNode
  z?:         number
  maxH?:      string
  /** Sin cabecera ni padding: el contenido ocupa todo (p. ej. foto hero) */
  sinPadding?: boolean
}

export function Sheet({ onCerrar, children, titulo, icono, pie, z = 300, maxH = '90vh', sinPadding }: SheetProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCerrar() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCerrar])

  return createPortal(
    <div
      className="fixed inset-0 flex flex-col justify-end items-center bg-black/60 backdrop-blur-[3px] animate-fade-in"
      style={{ zIndex: z }}
      onClick={e => { if (e.target === e.currentTarget) onCerrar() }}
    >
      <div
        className="w-full max-w-md bg-panel rounded-t-[28px] flex flex-col overflow-hidden border-t border-white/[0.08] shadow-[0_-20px_60px_-20px_rgba(0,0,0,0.8)] animate-sheet-up"
        style={{ maxHeight: maxH }}
        onClick={e => e.stopPropagation()}
      >
        {!sinPadding && (
          <div className="shrink-0 pt-2.5 pb-1">
            <div className="w-10 h-1 rounded-full bg-white/15 mx-auto" />
          </div>
        )}
        {titulo && (
          <div className="shrink-0 flex items-center justify-between px-5 pt-1.5 pb-3 border-b border-white/[0.05]">
            <h2 className="text-[17px] font-bold text-slate-100 flex items-center gap-2.5 tracking-tight">
              {icono}
              {titulo}
            </h2>
            <BotonCerrar onClick={onCerrar} />
          </div>
        )}
        <div className={`flex-1 overflow-y-auto overscroll-contain ${sinPadding ? '' : 'px-5 pt-4 pb-5'} ${pie ? '' : 'pb-sheet'}`}>
          {children}
        </div>
        {pie && (
          <div className="shrink-0 px-5 pt-3 pb-sheet border-t border-white/[0.05] bg-panel">
            {pie}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}

export function BotonCerrar({ onClick, className = '' }: { onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Cerrar"
      className={`w-8 h-8 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-slate-400 hover:text-slate-100 press ${className}`}
    >
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  )
}

// ─────────────────────────────────────────────────────────────
//  Control segmentado
// ─────────────────────────────────────────────────────────────

interface SegItem<T extends string> {
  id:     T
  label:  string
  icono?: ReactNode
  badge?: number | boolean
}

export function Segmentado<T extends string>({ items, activo, onChange, acento = '#00D1BD' }: {
  items:    SegItem<T>[]
  activo:   T
  onChange: (id: T) => void
  acento?:  string
}) {
  return (
    <div className="flex bg-black/25 border border-white/[0.05] rounded-2xl p-1 gap-1">
      {items.map(it => {
        const sel = it.id === activo
        return (
          <button
            key={it.id}
            type="button"
            onClick={() => onChange(it.id)}
            className={`relative flex-1 min-w-0 flex items-center justify-center gap-1.5 py-2 px-1 rounded-xl text-[12.5px] font-bold transition-all ${
              sel ? 'text-slate-50' : 'text-slate-500 hover:text-slate-300'
            }`}
            style={sel ? {
              background: `linear-gradient(180deg, ${acento}33, ${acento}1A)`,
              boxShadow: `inset 0 0 0 1px ${acento}55, 0 4px 14px -6px ${acento}88`,
              color: acento,
            } : undefined}
          >
            {it.icono && <span className="shrink-0 opacity-90">{it.icono}</span>}
            <span className="truncate">{it.label}</span>
            {typeof it.badge === 'number' && it.badge > 0 && (
              <span className="text-[9.5px] font-bold px-1.5 py-px rounded-full bg-white/10 text-current">{it.badge}</span>
            )}
            {it.badge === true && (
              <span className="absolute top-1.5 right-2 w-1.5 h-1.5 rounded-full bg-sol shadow-[0_0_6px_#F5B82E]" />
            )}
          </button>
        )
      })}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  Set de íconos de línea
// ─────────────────────────────────────────────────────────────

export type NombreIcono =
  | 'anzuelo' | 'pez' | 'trofeo' | 'regla' | 'balanza' | 'sol' | 'luna'
  | 'hoja' | 'ancla' | 'brujula' | 'reloj' | 'pin' | 'llama' | 'libro'
  | 'calendario' | 'corona' | 'olas' | 'estrella' | 'track' | 'medalla'
  | 'candado' | 'mas' | 'basura' | 'descarga' | 'gps' | 'mapa' | 'flecha'
  | 'carnada' | 'viento' | 'termometro' | 'gota' | 'buscar' | 'check' | 'nube'

const PATHS: Record<NombreIcono, ReactNode> = {
  nube: <><path d="M17.5 19H7a5 5 0 1 1 1.1-9.88A6 6 0 0 1 19.5 11a4 4 0 0 1-2 8Z"/><path d="m3 3 18 18"/></>,
  anzuelo:    <><circle cx="15" cy="3.5" r="1.5" /><path d="M15 5v9.5a5.5 5.5 0 0 1-11 0V11l3.5 3" /></>,
  pez:        <><path d="M6.5 12s-1.5-6 5-6 10 6 10 6-4.5 6-10 6-5-6-5-6z" /><path d="M2 8.5c1 1.2 2.5 3.5 2.5 3.5S3 14.3 2 15.5" /><circle cx="15.5" cy="11" r="0.9" fill="currentColor" /></>,
  trofeo:     <><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z" /><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" /></>,
  regla:      <><path d="M3 15.5L15.5 3 21 8.5 8.5 21z" /><path d="M7 12l2 2M10 9l2 2M13 6l2 2" /></>,
  balanza:    <><path d="M12 3v18M6 21h12M5 7h14" /><path d="M5 7l-3 7a3 3 0 0 0 6 0L5 7zM19 7l-3 7a3 3 0 0 0 6 0l-3-7z" /></>,
  sol:        <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  luna:       <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z" />,
  hoja:       <><path d="M11 20A7 7 0 0 1 4 13c0-5 4-9 16-10-1 12-5 16-9 17z" /><path d="M4 20c4-4 7-7 11-10" /></>,
  ancla:      <><circle cx="12" cy="5" r="3" /><path d="M12 22V8M5 12H2a10 10 0 0 0 20 0h-3" /></>,
  brujula:    <><circle cx="12" cy="12" r="10" /><path d="M16.2 7.8l-2.1 6.3-6.3 2.1 2.1-6.3z" /></>,
  reloj:      <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
  pin:        <><path d="M12 22s7-6.3 7-12a7 7 0 0 0-14 0c0 5.7 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></>,
  llama:      <path d="M12 22c4 0 7-2.7 7-7 0-4-3-6.5-4-10-2 2-3 3.5-3 6-1.5-1-2-2.5-2-4C7 9 5 11.5 5 15c0 4.3 3 7 7 7z" />,
  libro:      <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z" /><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" /></>,
  calendario: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
  corona:     <path d="M3 18h18M4 15l-1-9 5 4 4-6 4 6 5-4-1 9z" />,
  olas:       <><path d="M2 7c.6.5 1.2 1 2.5 1C7 8 7 6 9.5 6s2.5 2 5 2 2.5-2 5-2c1.3 0 1.9.5 2.5 1" /><path d="M2 13c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2c1.3 0 1.9.5 2.5 1" /><path d="M2 19c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2c1.3 0 1.9.5 2.5 1" /></>,
  estrella:   <path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />,
  track:      <path d="M21 3L3 10.5v1l6.8 2.7L12.5 21h1z" />,
  medalla:    <><circle cx="12" cy="15" r="6" /><path d="M8.5 10L6 2h4l2 5 2-5h4l-2.5 8" /></>,
  candado:    <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
  mas:        <path d="M12 5v14M5 12h14" />,
  basura:     <><path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15" /></>,
  descarga:   <><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></>,
  gps:        <><circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="8" /><path d="M12 1v3M12 20v3M1 12h3M20 12h3" /></>,
  mapa:       <><path d="M9 3L3 5v16l6-2 6 2 6-2V3l-6 2z" /><path d="M9 3v16M15 5v16" /></>,
  flecha:     <path d="M9 6l6 6-6 6" />,
  carnada:    <><path d="M6 8c0-3 6-3 6 0s6 3 6 0" /><path d="M6 14c0-3 6-3 6 0s6 3 6 0" /><path d="M12 14v7" /></>,
  viento:     <><path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2" /><path d="M9.6 4.6A2 2 0 1 1 11 8H2" /><path d="M12.6 19.4A2 2 0 1 0 14 16H2" /></>,
  termometro: <><path d="M14 14.8V4a2 2 0 0 0-4 0v10.8a4 4 0 1 0 4 0z" /></>,
  gota:       <path d="M12 2.7l5.7 5.6a8 8 0 1 1-11.4 0z" />,
  buscar:     <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>,
  check:      <path d="M20 6L9 17l-5-5" />,
}

export function Icono({ n, size = 18, stroke = 1.8, className = '', style }: {
  n: NombreIcono; size?: number; stroke?: number; className?: string; style?: React.CSSProperties
}) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
         strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" className={className} style={style} aria-hidden>
      {PATHS[n]}
    </svg>
  )
}

// ─────────────────────────────────────────────────────────────
//  Estado vacío
// ─────────────────────────────────────────────────────────────

export function EstadoVacio({ icono, titulo, texto, color = '#00D1BD', children }: {
  icono: NombreIcono; titulo: string; texto: string; color?: string; children?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center gap-3 py-12 animate-rise">
      <div className="relative w-20 h-20 rounded-[26px] flex items-center justify-center"
           style={{ background: `radial-gradient(circle at 30% 20%, ${color}33, ${color}0D)`, border: `1px solid ${color}33`, color }}>
        <Icono n={icono} size={34} stroke={1.5} />
      </div>
      <div>
        <p className="text-slate-200 text-[15px] font-bold">{titulo}</p>
        <p className="text-slate-500 text-[12.5px] mt-1 max-w-[240px] leading-relaxed">{texto}</p>
      </div>
      {children}
    </div>
  )
}
