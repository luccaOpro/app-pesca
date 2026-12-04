import type { ReactNode } from 'react'
import { LocationPill } from './LocationPill'

interface Props {
  /** Texto a mostrar arriba a la izquierda — por defecto fecha de "hoy" */
  fecha?: Date
  /** Etiqueta superior (default: "HOY") */
  etiqueta?: string
  /** Título alternativo (reemplaza fecha/etiqueta) */
  titulo?: string
  /** Línea chica debajo del título */
  subtitulo?: string
  /** Nombre de la ubicación */
  locationName: string
  /** Handler para abrir el picker */
  onLocationClick: () => void
  /** Acción extra opcional a la derecha del pill (ej. botón de mapa, ajustes) */
  extra?: ReactNode
  /** Color del indicador de condición de pesca (punto pulsante) */
  scoreColor?: string
  /** Si se provee, el área izquierda (dot + fecha) es tappable para abrir desglose */
  onScoreClick?: () => void
}

function formatFechaCorta(d: Date): string {
  const s = d.toLocaleDateString('es-AR', {
    weekday: 'long', day: 'numeric', month: 'short',
  }).replace(/\./g, '')
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/**
 * Header común a las pantallas con ubicación.
 * Respeta safe-area (notch) arriba.
 */
export function AppHeader({
  fecha,
  etiqueta = 'Hoy',
  titulo,
  subtitulo,
  locationName,
  onLocationClick,
  extra,
  scoreColor,
  onScoreClick,
}: Props) {
  const leftInner = (
    <>
      {scoreColor && (
        <span className="relative w-2.5 h-2.5 shrink-0">
          <span className="absolute inset-0 rounded-full animate-ping opacity-60" style={{ background: scoreColor }} />
          <span className="absolute inset-0 rounded-full" style={{ background: scoreColor, boxShadow: `0 0 8px ${scoreColor}` }} />
        </span>
      )}
      {titulo ? (
        <div className="flex flex-col min-w-0 text-left">
          <span className="text-[20px] font-extrabold text-slate-50 truncate tracking-tight leading-tight">{titulo}</span>
          {subtitulo && <span className="text-[11px] font-semibold text-slate-500 truncate leading-tight">{subtitulo}</span>}
        </div>
      ) : (
        <div className="flex flex-col min-w-0 text-left">
          <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-slate-500 leading-tight">
            {etiqueta}
          </span>
          <span className="text-[15px] font-bold text-slate-100 truncate leading-tight">
            {formatFechaCorta(fecha ?? new Date())}
          </span>
        </div>
      )}
    </>
  )

  return (
    <header className="shrink-0 bg-[#0B1928]/80 backdrop-blur-xl border-b border-white/[0.05] px-4 pt-safe-plus-3 pb-3 flex items-center justify-between gap-2 relative z-10">
      {onScoreClick ? (
        <button onClick={onScoreClick} className="flex items-center gap-2.5 min-w-0 press">
          {leftInner}
        </button>
      ) : (
        <div className="flex items-center gap-2.5 min-w-0">{leftInner}</div>
      )}
      <div className="flex items-center gap-1.5 shrink-0">
        {extra}
        <LocationPill name={locationName} onClick={onLocationClick} />
      </div>
    </header>
  )
}
