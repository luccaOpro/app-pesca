import { Icono, type NombreIcono } from './ui'

export type Tab = 'inicio' | 'mapa' | 'clima' | 'salidas'

const TABS: { id: Tab; label: string; icono: NombreIcono | 'casa' | 'nube' }[] = [
  { id: 'inicio',  label: 'Inicio',   icono: 'casa'    },
  { id: 'mapa',    label: 'Mapa',     icono: 'brujula' },
  { id: 'clima',   label: 'Clima',    icono: 'nube'    },
  { id: 'salidas', label: 'Bitácora', icono: 'libro'   },
]

function IconoTab({ n, activo }: { n: (typeof TABS)[number]['icono']; activo: boolean }) {
  const sw = activo ? 2 : 1.7
  if (n === 'casa') return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H4.5A1.5 1.5 0 0 1 3 20z" fill={activo ? 'currentColor' : 'none'} fillOpacity={0.15} />
    </svg>
  )
  if (n === 'nube') return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" fill={activo ? 'currentColor' : 'none'} fillOpacity={0.15} />
    </svg>
  )
  return <Icono n={n} size={22} stroke={sw} />
}

interface Props {
  active: Tab
  onChange: (tab: Tab) => void
  /** Punto de aviso sobre una pestaña (p. ej. logros nuevos) */
  aviso?: Partial<Record<Tab, boolean>>
}

export function BottomNav({ active, onChange, aviso }: Props) {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-white/[0.06] bg-[rgba(6,13,24,0.88)] backdrop-blur-xl pb-safe">
      <div className="flex max-w-md mx-auto px-2" style={{ height: 'var(--nav-base)' }}>
        {TABS.map(({ id, label, icono }) => {
          const isActive = active === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={`relative flex-1 flex flex-col items-center justify-center gap-1 transition-colors ${
                isActive ? 'text-marea' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <span className={`relative flex items-center justify-center w-14 h-8 rounded-full transition-all duration-300 ${
                isActive ? 'bg-marea/15' : ''
              }`}>
                <IconoTab n={icono} activo={isActive} />
                {aviso?.[id] && (
                  <span className="absolute top-0.5 right-3 w-2 h-2 rounded-full bg-sol ring-2 ring-[#060D18]" />
                )}
              </span>
              <span className={`text-[10.5px] tracking-wide leading-none ${isActive ? 'font-bold' : 'font-semibold'}`}>{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
