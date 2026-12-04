import type { ReactNode } from 'react'

interface Props {
  title: string
  children: ReactNode
  className?: string
  /** Contenido extra a la derecha del título (ej. "Ver más →") */
  headerExtra?: ReactNode
  /** Ícono chico a la izquierda del título */
  icon?: ReactNode
  /** Color del ícono */
  accent?: string
}

export function Card({ title, children, className = '', headerExtra, icon, accent = '#00D1BD' }: Props) {
  return (
    <section className={`card-glass rounded-3xl p-4 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <h2 className="flex items-center gap-2 select-none">
          {icon && (
            <span className="w-6 h-6 rounded-lg flex items-center justify-center"
                  style={{ color: accent, background: `${accent}1A` }}>
              {icon}
            </span>
          )}
          <span className="label-caps">{title}</span>
        </h2>
        {headerExtra}
      </div>
      {children}
    </section>
  )
}
