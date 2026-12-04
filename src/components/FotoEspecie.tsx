import { useId, useState, type ReactNode } from 'react'
import type { Especie, Silueta } from '../data/especies'
import { useFotoEspecie } from '../lib/fotos'
import { PezSVG } from './pez/PezSVG'
import { ESPECS } from './pez/especs'

// ─────────────────────────────────────────────────────────────
//  Ilustración de respaldo (sin conexión / sin foto)
// ─────────────────────────────────────────────────────────────

const CUERPOS: Record<Silueta, { body: string; extra?: string; barbas?: boolean }> = {
  fusiforme: {
    body:  'M28 62 C 52 30, 118 26, 158 52 L 186 36 L 178 62 L 186 88 L 158 72 C 118 98, 52 94, 28 62 Z',
    extra: 'M80 36 C 92 22, 108 20, 118 34 Z M96 88 C 104 98, 116 100, 124 90 Z',
  },
  alto: {
    body:  'M32 62 C 44 16, 124 12, 150 50 L 182 28 L 172 62 L 182 96 L 150 74 C 124 112, 44 108, 32 62 Z',
    extra: 'M74 26 C 92 4, 116 6, 126 30 Z M84 100 C 98 114, 116 112, 124 96 Z',
  },
  bagre: {
    body:  'M24 66 C 28 48, 70 42, 118 48 C 144 52, 158 55, 166 58 L 190 42 L 183 62 L 190 82 L 164 70 C 138 76, 82 84, 42 78 C 30 76, 24 72, 24 66 Z',
    extra: 'M70 44 C 76 30, 88 28, 92 44 Z M120 50 C 126 44, 138 44, 140 52 Z',
    barbas: true,
  },
  plano: {
    body:  'M26 60 C 36 22, 140 18, 160 54 L 184 44 L 184 76 L 160 66 C 140 102, 36 98, 26 60 Z',
    extra: 'M40 40 C 80 14, 130 16, 156 46 M40 80 C 80 106, 130 104, 156 74',
  },
  tiburon: {
    body:  'M18 64 C 48 46, 108 42, 150 56 L 186 28 L 176 62 L 190 86 L 150 70 C 108 82, 48 80, 18 64 Z',
    extra: 'M82 47 L 98 22 L 110 47 Z M60 74 L 70 90 L 80 76 Z',
  },
  alargado: {
    body:  'M20 62 C 40 44, 122 44, 164 54 L 190 40 L 183 62 L 190 84 L 164 70 C 122 80, 40 80, 20 62 Z',
    extra: 'M96 47 C 106 36, 122 36, 128 50 Z',
  },
}

const FONDO = 'radial-gradient(80% 60% at 70% 0%, rgba(0,209,189,0.22), transparent 65%), radial-gradient(60% 50% at 10% 100%, rgba(245,184,46,0.08), transparent 70%), linear-gradient(180deg, #15395F 0%, #0B2340 55%, #071526 100%)'

export function IlustracionPez({ especie, className = '' }: { especie: Especie; className?: string }) {
  const spec = ESPECS[especie.id]
  // id único por instancia: la misma especie puede aparecer varias veces en
  // pantalla (tarjeta + ficha) y los degradados SVG no deben chocar
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <div className={`${className} overflow-hidden`} style={{ background: FONDO }} aria-hidden>
      {/* Haces de luz */}
      <div className="absolute inset-0 pointer-events-none opacity-60"
           style={{ background: 'repeating-linear-gradient(105deg, rgba(255,255,255,0) 0 38px, rgba(160,240,255,0.05) 38px 52px, rgba(255,255,255,0) 52px 90px)' }} />
      <div className="absolute" style={{ inset: '3% 4% 18% 4%' }}>
        {spec ? <PezSVG e={spec} id={`pez-${especie.id}-${uid}`} /> : <SiluetaSimple especie={especie} />}
      </div>
    </div>
  )
}

function SiluetaSimple({ especie }: { especie: Especie }) {
  const s   = CUERPOS[especie.silueta]
  const gid = `g-${especie.id}`
  const ojoX = especie.silueta === 'bagre' ? 38 : 46
  return (
    <svg viewBox="-10 -14 220 152" preserveAspectRatio="xMidYMid meet" className="w-full h-full">
      <defs>
        <linearGradient id={`${gid}-pez`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={especie.color} stopOpacity="1" />
          <stop offset="60%"  stopColor={especie.color} stopOpacity="0.75" />
          <stop offset="100%" stopColor="#E8F1F8" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      {s.extra && <path d={s.extra} fill={especie.color} fillOpacity="0.55" stroke={especie.color} strokeOpacity="0.4" strokeWidth="1" />}
      <path d={s.body} fill={`url(#${gid}-pez)`} />
      <circle cx={ojoX} cy="56" r="4.2" fill="#0B1928" />
    </svg>
  )
}

// ─────────────────────────────────────────────────────────────
//  Foto con "revelado" de la app + ilustración debajo
// ─────────────────────────────────────────────────────────────

interface Props {
  especie:    Especie
  /** thumb: tarjetas y listas · hd: cabecera de ficha */
  calidad?:   'thumb' | 'hd'
  className?: string
  bloqueada?: boolean
  /** Contenido superpuesto (título, badges…) */
  children?:  ReactNode
  /** Sin fundido inferior (miniaturas chicas) */
  sinFundido?: boolean
}

export function FotoEspecie({ especie, calidad = 'thumb', className = '', bloqueada, children, sinFundido }: Props) {
  const foto = useFotoEspecie(especie)
  const [cargada, setCargada] = useState<string | null>(null)
  const src = foto ? (calidad === 'hd' ? foto.hd : foto.thumb) : null
  const visible = !!src && cargada === src

  return (
    <div className={`foto-app ${bloqueada ? 'bloqueada' : ''} ${className}`}>
      <IlustracionPez especie={especie} className="absolute inset-0 w-full h-full" />
      {src && (
        <img
          key={src}
          src={src}
          alt={especie.nombre}
          loading="lazy"
          decoding="async"
          draggable={false}
          onLoad={() => setCargada(src)}
          onError={() => setCargada(null)}
          style={{ opacity: visible ? 1 : 0 }}
        />
      )}
      <div className="tinte" />
      {!sinFundido && <div className="vineta" />}
      {children && <div className="absolute inset-0">{children}</div>}
    </div>
  )
}

/** Crédito de la foto (licencias CC exigen atribución). */
export function CreditoFoto({ especie }: { especie: Especie }) {
  const foto = useFotoEspecie(especie)
  if (!foto) return (
    <p className="text-[10px] text-slate-600">Ilustración de la app · la foto se descarga con conexión</p>
  )
  return (
    <p className="text-[10px] text-slate-600 leading-snug">
      Foto: {foto.atribucion || 'iNaturalist'} · <span className="font-mono">{foto.licencia}</span> · vía iNaturalist
    </p>
  )
}
