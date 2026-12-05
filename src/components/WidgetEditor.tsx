import { createPortal } from 'react-dom'
import { useCallback, useEffect, useRef, useState } from 'react'
import { type WidgetSlot, WIDGET_META, saveWidgets, resetWidgets } from '../lib/widgets'

interface Props {
  slots:    WidgetSlot[]
  onSave:   (slots: WidgetSlot[]) => void
  onCerrar: () => void
}

function EyeIcon({ visible }: { visible: boolean }) {
  if (visible) return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none"
         stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  )
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none"
         stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  )
}

export function WidgetEditor({ slots: initialSlots, onSave, onCerrar }: Props) {
  const [slots, setSlots] = useState<WidgetSlot[]>(initialSlots)

  // Mirror slots in a ref so imperative handlers always see fresh data
  const slotsRef = useRef(slots)
  slotsRef.current = slots

  const dragFromRef = useRef<number | null>(null)
  const listRef     = useRef<HTMLDivElement>(null)

  // ── Touch drag-and-drop ──────────────────────────────────────────────────────
  const onTouchMove = useCallback((e: TouchEvent) => {
    if (dragFromRef.current === null) return
    e.preventDefault()   // stop list scrolling while dragging
    const touch = e.touches[0]
    const el  = document.elementFromPoint(touch.clientX, touch.clientY)
    const row = el?.closest('[data-row]') as HTMLElement | null
    if (!row) return
    const toIdx = parseInt(row.dataset.row ?? '-1', 10)
    if (isNaN(toIdx) || toIdx === dragFromRef.current) return
    const newSlots = [...slotsRef.current]
    const [item] = newSlots.splice(dragFromRef.current, 1)
    newSlots.splice(toIdx, 0, item)
    dragFromRef.current = toIdx
    setSlots(newSlots)
  }, [])

  const onTouchEnd = useCallback(() => {
    dragFromRef.current = null
  }, [])

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    list.addEventListener('touchmove',   onTouchMove, { passive: false })
    list.addEventListener('touchend',    onTouchEnd)
    list.addEventListener('touchcancel', onTouchEnd)
    return () => {
      list.removeEventListener('touchmove',   onTouchMove)
      list.removeEventListener('touchend',    onTouchEnd)
      list.removeEventListener('touchcancel', onTouchEnd)
    }
  }, [onTouchMove, onTouchEnd])

  // ── Actions ──────────────────────────────────────────────────────────────────
  function toggleVisible(idx: number) {
    setSlots(prev => prev.map((s, i) => i === idx ? { ...s, visible: !s.visible } : s))
  }

  function handleSave() {
    saveWidgets(slots)
    onSave(slots)
    onCerrar()
  }

  function handleReset() {
    const def = resetWidgets()
    setSlots(def)
    onSave(def)
    onCerrar()
  }

  return createPortal(
    <div className="fixed inset-0 z-[600] flex flex-col bg-[#0B1928]">

      {/* ── Header ── */}
      <div className="shrink-0 flex items-center justify-between px-5 pt-10 pb-3 border-b border-white/[0.06]">
        <div>
          <h2 className="text-base font-semibold text-slate-100">Personalizar pantalla</h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Arrastrá ≡ para reordenar · Tocá el ojo para ocultar
          </p>
        </div>
        <button
          onClick={handleSave}
          className="px-4 py-1.5 rounded-full text-sm font-semibold text-slate-900"
          style={{ background: 'linear-gradient(135deg,#00D1BD 0%,#00967F 100%)' }}
        >
          Listo
        </button>
      </div>

      {/* ── Lista ── */}
      <div ref={listRef} className="flex-1 overflow-y-auto overscroll-contain px-4 py-3">
        {slots.map((slot, idx) => {
          const meta = WIDGET_META[slot.id]
          return (
            <div
              key={slot.id}
              data-row={idx}
              className={`flex items-center gap-3 px-3 py-3 rounded-2xl mb-2 transition-opacity select-none ${
                slot.visible ? 'bg-white/[0.05]' : 'bg-white/[0.02] opacity-40'
              }`}
            >
              {/* Drag handle — touch-action:none prevents scroll on this touch sequence */}
              <div
                className="shrink-0 flex flex-col gap-[4px] px-1 py-1 cursor-grab active:cursor-grabbing"
                style={{ touchAction: 'none' }}
                onTouchStart={() => { dragFromRef.current = idx }}
              >
                <span className="block w-4 h-[2px] rounded-full bg-slate-600" />
                <span className="block w-4 h-[2px] rounded-full bg-slate-600" />
                <span className="block w-4 h-[2px] rounded-full bg-slate-600" />
              </div>

              {/* Emoji */}
              <span className="text-[22px] leading-none shrink-0">{meta.emoji}</span>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-slate-200 leading-tight">{meta.label}</p>
                <p className="text-[11px] text-slate-500 leading-tight mt-0.5">{meta.desc}</p>
              </div>

              {/* Toggle visibility */}
              <button
                onClick={() => toggleVisible(idx)}
                className={`shrink-0 p-2 rounded-xl transition-colors ${
                  slot.visible
                    ? 'text-teal-400 bg-teal-500/10'
                    : 'text-slate-600 bg-white/[0.03]'
                }`}
              >
                <EyeIcon visible={slot.visible} />
              </button>
            </div>
          )
        })}
      </div>

      {/* ── Footer ── */}
      <div className="shrink-0 px-5 pb-10 pt-3 border-t border-white/[0.06]">
        <button
          onClick={handleReset}
          className="w-full py-3 rounded-2xl text-sm font-medium border border-white/[0.09] text-slate-400
                     flex items-center justify-center gap-2 bg-white/[0.03]"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none"
               stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="1 4 1 10 7 10"/>
            <path d="M3.51 15a9 9 0 1 0 .49-3.28"/>
          </svg>
          Restaurar orden predeterminado
        </button>
      </div>

    </div>,
    document.body,
  )
}
