import { createPortal } from 'react-dom'

interface Props {
  titulo:          string
  mensaje:         string
  textoConfirmar?: string
  textoCancelar?:  string
  /** Si true (default), el botón principal es rojo y el ícono es ⚠. */
  destructivo?:    boolean
  onConfirmar:     () => void
  onCancelar:      () => void
}

export function ConfirmDialog({
  titulo, mensaje,
  textoConfirmar = 'Eliminar',
  textoCancelar  = 'Cancelar',
  destructivo    = true,
  onConfirmar, onCancelar,
}: Props) {
  return createPortal(
    <div
      className="fixed inset-0 z-[700] flex items-center justify-center px-5 bg-black/70 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onCancelar() }}
    >
      <div
        className="bg-[#0E1F38] rounded-3xl border border-white/[0.06] max-w-sm w-full p-5 flex flex-col gap-3 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              destructivo
                ? 'bg-red-500/15 text-red-400'
                : 'bg-teal-500/15 text-teal-400'
            }`}
          >
            {destructivo ? (
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
                   stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9"  x2="12"    y2="13"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
                   stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="16" x2="12"    y2="12"/>
                <line x1="12" y1="8"  x2="12.01" y2="8"/>
              </svg>
            )}
          </div>
          <h2 className="text-base font-semibold text-slate-100">{titulo}</h2>
        </div>

        <p className="text-sm text-slate-400 leading-relaxed">{mensaje}</p>

        <div className="flex gap-2 mt-2">
          <button
            onClick={onCancelar}
            className="flex-1 py-3 rounded-2xl text-sm font-medium text-slate-300 border border-white/[0.09] bg-white/[0.03] active:opacity-70"
          >
            {textoCancelar}
          </button>
          <button
            onClick={onConfirmar}
            className={`flex-1 py-3 rounded-2xl text-sm font-semibold text-white active:opacity-80 ${
              destructivo ? 'bg-red-500/85' : 'bg-teal-500/85'
            }`}
          >
            {textoConfirmar}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
