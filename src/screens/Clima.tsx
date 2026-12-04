import React, { useState } from 'react'
import { AppHeader } from '../components/AppHeader'
import { Icono, Segmentado } from '../components/ui'
import { wmoEmoji, wmoLabel, type DiaPronostico } from '../hooks/usePronostico'
import { colorViento, type HoraViento } from '../hooks/useWindHourly'
import type { FishingLocation } from '../data/locations'

type Vista = 'detalle' | 'mapa'
type Capa  = 'wind' | 'rain' | 'waves' | 'cape'

interface Props {
  location:      FishingLocation
  onLocationClick: () => void
  pronostico:    { dias: DiaPronostico[]; loading: boolean; error: string | null }
  vientoHorario: HoraViento[]
}

// ─────────────────────────────────────────────────────────────
//  Iconos de capas para vista Mapa
// ─────────────────────────────────────────────────────────────

function IconWind() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/>
      <path d="M9.6 4.6A2 2 0 1 1 11 8H2"/>
      <path d="M12.6 19.4A2 2 0 1 0 14 16H2"/>
    </svg>
  )
}
function IconRain() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 17.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 16.25"/>
      <line x1="8" y1="19" x2="8" y2="21"/><line x1="8" y1="13" x2="8" y2="15"/>
      <line x1="16" y1="19" x2="16" y2="21"/><line x1="16" y1="13" x2="16" y2="15"/>
      <line x1="12" y1="21" x2="12" y2="23"/><line x1="12" y1="15" x2="12" y2="17"/>
    </svg>
  )
}
function IconWaves() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5s2.5 2 5 2 2.5-2 5-2"/>
      <path d="M2 12c.6.5 1.2 1 2.5 1C7 13 7 11 9.5 11s2.5 2 5 2 2.5-2 5-2"/>
      <path d="M2 18c.6.5 1.2 1 2.5 1C7 19 7 17 9.5 17s2.5 2 5 2 2.5-2 5-2"/>
    </svg>
  )
}
function IconStorm() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 16.9A5 5 0 0 0 18 7h-1.26a8 8 0 1 0-11.62 9"/>
      <polyline points="13 11 9 17 15 17 11 23"/>
    </svg>
  )
}

const CAPAS: { id: Capa; label: string; Icon: () => React.ReactElement }[] = [
  { id: 'wind',  label: 'Viento',    Icon: IconWind  },
  { id: 'rain',  label: 'Lluvia',    Icon: IconRain  },
  { id: 'waves', label: 'Olas',      Icon: IconWaves },
  { id: 'cape',  label: 'Tormentas', Icon: IconStorm },
]

// ─────────────────────────────────────────────────────────────
//  Día expandido (lista vertical, mucho más legible)
// ─────────────────────────────────────────────────────────────

function DiaCard({ dia, isHoy, rango }: { dia: DiaPronostico; isHoy: boolean; rango: [number, number] }) {
  const [lo, hi] = rango
  const span  = Math.max(1, hi - lo)
  const left  = ((dia.tempMin - lo) / span) * 100
  const width = Math.max(6, ((dia.tempMax - dia.tempMin) / span) * 100)
  const kmh   = Math.round(dia.vientoKts * 1.852)
  return (
    <div className={`card-glass rounded-2xl px-3.5 py-3 flex items-center gap-3 ${isHoy ? 'border-marea/30!' : ''}`}>
      <div className="w-11 h-11 rounded-xl bg-white/[0.04] border border-white/[0.05] flex items-center justify-center shrink-0">
        <span className="text-[26px] leading-none">{wmoEmoji(dia.wmoCode)}</span>
      </div>

      <div className="w-[88px] min-w-0 shrink-0">
        <p className={`text-[13px] font-extrabold ${isHoy ? 'text-marea' : 'text-slate-100'}`}>
          {isHoy ? 'Hoy' : dia.diaSemana}
        </p>
        <p className="text-[11px] text-slate-500 truncate leading-tight">{wmoLabel(dia.wmoCode)}</p>
      </div>

      {/* Rango de temperatura relativo a la semana */}
      <div className="flex-1 flex items-center gap-2 min-w-0">
        <span className="text-[12px] font-mono text-slate-500 w-7 text-right">{dia.tempMin}°</span>
        <div className="flex-1 h-1.5 rounded-full bg-white/[0.06] relative overflow-hidden">
          <div className="absolute top-0 bottom-0 rounded-full"
               style={{ left: `${left}%`, width: `${width}%`, background: 'linear-gradient(90deg, #5EC8F2, #FCD34D, #F97316)' }} />
        </div>
        <span className="text-[13px] font-mono font-semibold text-slate-100 w-7">{dia.tempMax}°</span>
      </div>

      <div className="flex flex-col items-end shrink-0 w-12">
        <span className="text-[12px] font-mono font-semibold tabular-nums" style={{ color: colorViento(dia.vientoKts) }}>{kmh}</span>
        <span className="text-[9px] text-slate-600 font-semibold">km/h</span>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  Viento por hora — versión expandida (más alto)
// ─────────────────────────────────────────────────────────────

function VientoHorarioExpandido({ horas }: { horas: HoraViento[] }) {
  if (horas.length === 0) return null
  const maxKt = Math.max(15, ...horas.map(h => h.speedKts))
  const BAR_H = 88

  return (
    <section className="card-glass rounded-3xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="label-caps">
          Viento próximas {horas.length}h
        </h2>
        <span className="text-[10px] text-slate-600">km/h</span>
      </div>

      <div className="flex items-end gap-1 overflow-x-auto pb-1">
        {horas.map(h => {
          const heightPct = (h.speedKts / maxKt) * 100
          const color     = colorViento(h.speedKts)
          return (
            <div key={h.ts} className="flex flex-col items-center gap-1 min-w-[30px] flex-1">
              <span className="text-[10px] font-mono tabular-nums text-slate-300 leading-none">
                {Math.round(h.speedKts * 1.852)}
              </span>
              <div className="w-full flex items-end justify-center" style={{ height: BAR_H }}>
                <div
                  className="w-3.5 rounded-full transition-all"
                  style={{ height: `${Math.max(4, heightPct)}%`, background: `linear-gradient(180deg, ${color}, ${color}55)`, boxShadow: `0 0 8px -2px ${color}` }}
                />
              </div>
              <svg viewBox="0 0 16 16" width="12" height="12"
                   style={{ transform: `rotate(${h.dirDeg + 180}deg)` }}>
                <path d="M8 1 L4 12 L8 9 L12 12 Z" fill="#94a3b8"/>
              </svg>
              <span className="text-[9px] font-mono text-slate-600 leading-none">
                {h.hora}
              </span>
            </div>
          )
        })}
      </div>

      {/* Leyenda de colores */}
      <div className="mt-3 flex items-center gap-3 text-[9px] text-slate-600">
        <LegendDot color="#00D1BD" label="≤9" />
        <LegendDot color="#86EFAC" label="≤19" />
        <LegendDot color="#FBBF24" label="≤28" />
        <LegendDot color="#F97316" label="≤46" />
        <LegendDot color="#EF4444" label=">46" />
      </div>
    </section>
  )
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className="w-2 h-2 rounded-sm" style={{ background: color }} />
      <span>{label}</span>
    </span>
  )
}

// ─────────────────────────────────────────────────────────────
//  Mapa Windy embebido
// ─────────────────────────────────────────────────────────────

function MapaWindy({ location }: { location: FishingLocation }) {
  const [capa, setCapa] = useState<Capa>('wind')

  const params = new URLSearchParams({
    lat:        location.lat.toFixed(4),
    lon:        location.lon.toFixed(4),
    zoom:       '8',
    level:      'surface',
    overlay:    capa,
    product:    'ecmwf',
    menu:       '',
    message:    '',
    marker:     'true',
    type:       'map',
    location:   'coordinates',
    detail:     '',
    metricWind: 'km/h',
    metricTemp: '°C',
  })

  const src = `https://embed.windy.com/embed2.html?${params}`

  return (
    <div className="flex flex-col w-full h-full">
      {/* Selector de capa */}
      <div className="px-4 pt-3 pb-3 flex gap-2 overflow-x-auto no-scrollbar shrink-0">
        {CAPAS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setCapa(id)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[13px] font-bold whitespace-nowrap transition-colors press ${
              capa === id
                ? 'btn-marea'
                : 'bg-white/[0.04] border border-white/[0.08] text-slate-400 hover:text-slate-200'
            }`}
          >
            <Icon />
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 relative min-h-0">
        <iframe
          key={src}
          src={src}
          title={`Mapa de ${CAPAS.find(c => c.id === capa)?.label}`}
          className="absolute inset-0 w-full h-full border-0"
          allowFullScreen
        />
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  Componente principal
// ─────────────────────────────────────────────────────────────

export function Clima({ location, onLocationClick, pronostico, vientoHorario }: Props) {
  const [vista, setVista] = useState<Vista>('detalle')

  return (
    <div className="flex flex-col h-full">
      <AppHeader
        titulo="Clima"
        locationName={location.name}
        onLocationClick={onLocationClick}
      />

      {/* Toggle Detalle / Mapa */}
      <div className="shrink-0 px-4 pt-3 pb-1 max-w-md mx-auto w-full">
        <Segmentado<Vista>
          activo={vista}
          onChange={setVista}
          items={[
            { id: 'detalle', label: 'Pronóstico',  icono: <Icono n="termometro" size={15} /> },
            { id: 'mapa',    label: 'Mapa Windy', icono: <Icono n="mapa" size={15} /> },
          ]}
        />
      </div>

      {/* Contenido */}
      {vista === 'detalle' ? (
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <div className="max-w-md mx-auto w-full px-4 pt-3 pb-6 flex flex-col gap-3">

            {pronostico.loading && (
              <div className="flex flex-col gap-2 pt-1">
                {Array.from({ length: 5 }, (_, i) => <div key={i} className="h-[66px] rounded-2xl skeleton" />)}
              </div>
            )}
            {pronostico.error && (
              <p className="text-red-400 text-sm text-center py-8">Sin datos: {pronostico.error}</p>
            )}

            {/* Días */}
            {pronostico.dias.length > 0 && (
              <section className="flex flex-col gap-2">
                <h2 className="label-caps px-1">
                  Próximos {pronostico.dias.length} días
                </h2>
                {pronostico.dias.map((d, i) => (
                  <DiaCard key={d.fecha} dia={d} isHoy={i === 0}
                           rango={[Math.min(...pronostico.dias.map(x => x.tempMin)), Math.max(...pronostico.dias.map(x => x.tempMax))]} />
                ))}
              </section>
            )}

            {/* Viento por hora */}
            <VientoHorarioExpandido horas={vientoHorario} />

            <p className="text-[10px] text-slate-600 italic text-center mt-2">
              Pronóstico Open-Meteo · modelo ECMWF · viento a 10 m
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0">
          <MapaWindy location={location} />
        </div>
      )}
    </div>
  )
}
