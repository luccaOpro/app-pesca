import { createPortal } from 'react-dom'
import { CLAVE_BIENVENIDA } from '../lib/bienvenida'

/** Logo de Pique: el medidor de pique con el pez (mismo dibujo que el ícono). */
export function LogoPique({ size = 72, fraccion = 0.78, color = '#00D1BD' }: { size?: number; fraccion?: number; color?: string }) {
  const C = 54, r = 27, g0 = -120, g1 = 120
  const pt = (g: number) => {
    const a = (g * Math.PI) / 180
    return `${(C + r * Math.sin(a)).toFixed(2)} ${(C - r * Math.cos(a)).toFixed(2)}`
  }
  const arco = (a: number, b: number) => `M${pt(a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${pt(b)}`
  return (
    <svg viewBox="0 0 108 108" width={size} height={size} aria-hidden="true">
      <defs>
        <linearGradient id="logo-fondo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#123A5E" /><stop offset="1" stopColor="#0B1928" />
        </linearGradient>
      </defs>
      <rect width="108" height="108" rx="26" fill="url(#logo-fondo)" />
      <g transform="translate(54 54) scale(1.18) translate(-54 -54)">
        <path d={arco(g0, g1)} fill="none" stroke="#1E3D5C" strokeWidth="8" strokeLinecap="round" />
        <path d={arco(g0, g0 + (g1 - g0) * fraccion)} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" />
        <g transform={`translate(${C + 1} ${C + 3}) scale(1.05)`}>
          <path d="M-15 0C-10-8.5 4-9.5 11 0 4 9.5-10 8.5-15 0Z" fill="#F5B82E" />
          <path d="M9 0 19-7.5 17 0 19 7.5Z" fill="#F5B82E" />
          <path d="M-2-6.5C1-11 5-11 7-8" fill="none" stroke="#F5B82E" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="-9" cy="-1.6" r="1.9" fill="#0B1928" />
        </g>
      </g>
    </svg>
  )
}

const PUNTOS: Array<[string, string, string]> = [
  ['🎯', 'El pique de hoy', 'Un puntaje del 0 al 100 que junta marea, viento, presión y luna, con las mejores horas para salir.'],
  ['🌊', 'Mareas y pronóstico', 'Pleamar y bajamar, viento hora a hora y alerta de sudestada para tu lugar de pesca.'],
  ['📒', 'Tu bitácora', 'Anotá tus capturas, marcá spots y grabá tus salidas. Todo queda guardado en tu teléfono.'],
]

interface Props {
  /** elegirLugar: abrir el buscador de lugares al terminar */
  onTerminar: (elegirLugar: boolean) => void
}

export function Bienvenida({ onTerminar }: Props) {
  function terminar(elegirLugar: boolean) {
    try { localStorage.setItem(CLAVE_BIENVENIDA, '1') } catch { /* sin almacenamiento */ }
    onTerminar(elegirLugar)
  }

  return createPortal(
    <div className="fixed inset-0 z-[600] bg-[#0B1928] overflow-y-auto animate-fade-in"
         style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="min-h-full max-w-md mx-auto px-6 py-10 flex flex-col">
        <div className="flex flex-col items-center text-center gap-3 animate-rise">
          <LogoPique size={88} />
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-50">Pique</h1>
          <p className="text-base text-slate-300">¿Hay pique hoy? Mareas, viento, luna y solunar para pescar en tu zona.</p>
        </div>

        <ul className="mt-8 flex flex-col gap-4">
          {PUNTOS.map(([icono, titulo, texto]) => (
            <li key={titulo} className="flex gap-3.5 items-start">
              <span className="w-10 h-10 shrink-0 rounded-xl bg-white/[0.05] border border-white/[0.08] grid place-items-center text-lg">{icono}</span>
              <span>
                <span className="block text-sm font-semibold text-slate-100">{titulo}</span>
                <span className="block text-sm text-slate-400 leading-relaxed">{texto}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-8 px-4 py-3.5 rounded-2xl bg-teal-500/[0.08] border border-teal-500/25">
          <p className="text-sm font-semibold text-teal-200">Sobre tu ubicación</p>
          <p className="text-xs text-slate-300 leading-relaxed mt-1">
            Pique te la va a pedir solo en el mapa y al anotar una captura, para mostrarte dónde estás, grabar tus salidas y guardar dónde pescaste.
            No se comparte con nadie ni sale de tu teléfono. Para el pronóstico alcanza con elegir tu lugar de pesca.
          </p>
        </div>

        <p className="mt-4 text-[11px] text-slate-500 leading-relaxed">
          Las mareas, el viento y los mapas son pronósticos: sirven para planificar, no para navegar.
          Antes de salir revisá siempre los avisos de Prefectura.
        </p>

        <div className="mt-auto pt-8 flex flex-col gap-2">
          <button onClick={() => terminar(true)} className="w-full py-4 rounded-2xl text-base font-semibold btn-marea press">
            Elegir mi lugar de pesca
          </button>
          <button onClick={() => terminar(false)} className="w-full py-3 rounded-2xl text-sm text-slate-400 press">
            Ahora no
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
