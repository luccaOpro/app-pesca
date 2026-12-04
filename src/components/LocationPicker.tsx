import { useState } from 'react'
import { PRESET_LOCATIONS, type FishingLocation } from '../data/locations'
import { useGeoSearch } from '../hooks/useGeoSearch'
import { Icono, Sheet } from './ui'

interface Props {
  open: boolean
  onClose: () => void
  current: FishingLocation
  recents: FishingLocation[]
  onSelect: (loc: FishingLocation) => void
  onRemoveRecent: (id: string) => void
}

export function LocationPicker({ open, onClose, current, recents, onSelect, onRemoveRecent }: Props) {
  const [query, setQuery] = useState('')
  const { results, searching } = useGeoSearch(query)

  if (!open) return null

  const handleSelect = (loc: FishingLocation) => {
    onSelect(loc)
    setQuery('')
    onClose()
  }

  const handleClose = () => {
    setQuery('')
    onClose()
  }

  const hasQuery = query.trim().length >= 2
  const presets = PRESET_LOCATIONS.filter(p => !recents.some(r => r.id === p.id))

  return (
    <Sheet
      onCerrar={handleClose}
      z={250}
      maxH="85vh"
      titulo="Ubicación"
      icono={<span className="w-8 h-8 rounded-xl bg-marea/15 text-marea flex items-center justify-center"><Icono n="pin" size={17} /></span>}
    >
      <div className="relative mb-4">
        <Icono n="buscar" size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
        <input
          type="search"
          autoFocus
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Buscar ciudad, río o zona…"
          className="w-full pl-10 pr-10 py-3 rounded-xl bg-black/25 border border-white/[0.08] text-[15px] text-slate-100 placeholder:text-slate-600 outline-none focus:border-marea/50"
        />
        {searching && (
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-marea border-t-transparent animate-spin" />
        )}
      </div>

      {!hasQuery && (
        <div className="flex flex-col gap-4">
          {recents.length > 0 && (
            <Grupo titulo="Recientes">
              {recents.map(loc => (
                <Fila key={loc.id} loc={loc} activo={loc.id === current.id} onClick={() => handleSelect(loc)}
                      onQuitar={() => onRemoveRecent(loc.id)} />
              ))}
            </Grupo>
          )}
          {presets.length > 0 && (
            <Grupo titulo="Zonas de pesca">
              {presets.map(loc => (
                <Fila key={loc.id} loc={loc} activo={loc.id === current.id} onClick={() => handleSelect(loc)} />
              ))}
            </Grupo>
          )}
        </div>
      )}

      {hasQuery && !searching && results.length === 0 && (
        <p className="text-slate-500 text-center py-8 text-sm">Sin resultados para “{query}”</p>
      )}
      {hasQuery && results.length > 0 && (
        <Grupo titulo="Resultados">
          {results.map(loc => (
            <Fila key={loc.id} loc={loc} activo={false} onClick={() => handleSelect(loc)} />
          ))}
        </Grupo>
      )}
    </Sheet>
  )
}

function Grupo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="label-caps mb-2 px-1">{titulo}</p>
      <ul className="rounded-2xl bg-white/[0.03] border border-white/[0.06] divide-y divide-white/[0.05] overflow-hidden">
        {children}
      </ul>
    </div>
  )
}

function Fila({ loc, activo, onClick, onQuitar }: {
  loc: FishingLocation; activo: boolean; onClick: () => void; onQuitar?: () => void
}) {
  return (
    <li className="flex items-center">
      <button
        type="button"
        onClick={onClick}
        className={`flex-1 min-w-0 text-left px-3.5 py-3 flex items-center gap-3 transition-colors ${activo ? 'bg-marea/10' : 'hover:bg-white/[0.03]'}`}
      >
        <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${activo ? 'bg-marea/20 text-marea' : 'bg-white/[0.05] text-slate-500'}`}>
          <Icono n={activo ? 'check' : 'pin'} size={15} stroke={activo ? 2.6 : 1.8} />
        </span>
        <span className="min-w-0">
          <span className={`block text-[14.5px] font-semibold truncate ${activo ? 'text-teal-100' : 'text-slate-200'}`}>{loc.name}</span>
          <span className="block text-[10.5px] font-mono text-slate-600">{loc.lat.toFixed(2)}, {loc.lon.toFixed(2)}</span>
        </span>
      </button>
      {onQuitar && (
        <button
          type="button"
          onClick={onQuitar}
          className="shrink-0 w-10 h-10 mr-1 flex items-center justify-center text-slate-600 hover:text-red-400 transition-colors rounded-lg"
          aria-label={`Eliminar ${loc.name} de recientes`}
        >
          <Icono n="basura" size={15} />
        </button>
      )}
    </li>
  )
}
