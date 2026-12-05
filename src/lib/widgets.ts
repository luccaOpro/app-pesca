export type WidgetId =
  | 'pesca'
  | 'ventanas'
  | 'solunar'
  | 'pronostico'
  | 'sol'
  | 'viento_horario'
  | 'marea'
  | 'barometro'
  | 'luna_viento'

export interface WidgetSlot {
  id: WidgetId
  visible: boolean
}

export const WIDGET_META: Record<WidgetId, { label: string; emoji: string; desc: string }> = {
  pesca:          { label: 'Condiciones de pesca', emoji: '🎣', desc: 'Score y factores principales'        },
  ventanas:       { label: 'Ventana de pesca',     emoji: '⏱',  desc: 'Mejores horarios del día'           },
  solunar:        { label: 'Períodos solunares',   emoji: '🌕', desc: 'Tránsitos lunares y actividad'      },
  pronostico:     { label: 'Pronóstico',           emoji: '🌤', desc: 'Tiempo para los próximos 6 días'    },
  sol:            { label: 'Sol',                  emoji: '☀',  desc: 'Salida, puesta y arco solar'        },
  viento_horario: { label: 'Viento por hora',      emoji: '💨', desc: 'Evolución del viento (12 h)'        },
  marea:          { label: 'Marea',                emoji: '🌊', desc: 'Tabla y gráfico de mareas'          },
  barometro:      { label: 'Barómetro',            emoji: '📊', desc: 'Presión atmosférica y tendencia'    },
  luna_viento:    { label: 'Luna y viento',        emoji: '🌙', desc: 'Fase lunar y velocidad de viento'   },
}

const DEFAULT_WIDGETS: WidgetSlot[] = [
  { id: 'pesca',          visible: true },
  { id: 'ventanas',       visible: true },
  { id: 'solunar',        visible: true },
  { id: 'pronostico',     visible: true },
  { id: 'sol',            visible: true },
  { id: 'viento_horario', visible: true },
  { id: 'marea',          visible: true },
  { id: 'barometro',      visible: true },
  { id: 'luna_viento',    visible: true },
]

const STORAGE_KEY = 'pesca:widgets'

export function loadWidgets(): WidgetSlot[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return [...DEFAULT_WIDGETS]
    const parsed = JSON.parse(raw) as WidgetSlot[]
    // Keep stored order; append any new widgets not yet in storage
    const known   = new Set(DEFAULT_WIDGETS.map(w => w.id))
    const stored  = parsed.filter(w => known.has(w.id))
    const storedIds = new Set(stored.map(w => w.id))
    const missing = DEFAULT_WIDGETS.filter(w => !storedIds.has(w.id))
    return [...stored, ...missing]
  } catch {
    return [...DEFAULT_WIDGETS]
  }
}

export function saveWidgets(widgets: WidgetSlot[]): void {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(widgets)) } catch {}
}

export function resetWidgets(): WidgetSlot[] {
  try { localStorage.removeItem(STORAGE_KEY) } catch {}
  return [...DEFAULT_WIDGETS]
}
