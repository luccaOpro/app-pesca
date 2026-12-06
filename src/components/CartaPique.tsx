import { useEffect, useState } from 'react'
import type { CondicionItem } from '../lib/pesca'
import type { PuntajeHora } from '../lib/puntajes'
import { degToCuadrante } from '../lib/wind'
import { useRumbo } from '../hooks/useRumbo'

/**
 * Carta náutica del inicio: el pique del momento sobre un pedazo de carta.
 *
 * Todo lo que se ve sale de los datos del lugar:
 *  - el agua sube y baja por la playa con la marea real (la franja verde es la
 *    zona que la marea cubre y descubre, como en las cartas);
 *  - las rachas que cruzan el agua van hacia donde sopla el viento, más rápido
 *    cuanto más fuerte;
 *  - la rosa marca de dónde viene el viento y, con la brújula prendida, gira
 *    con el teléfono para que el norte de la rosa sea el norte real.
 */

const TINTA = '#1B2E4A'
const MAGENTA = '#B5007A'
const PAPEL = '#FBF8EF'
const TIERRA = '#EFE0B0'
const SECO = '#D5DFB9'      // zona que la marea cubre y descubre
const SOMERO = '#BFD9EA'
const MEDIO = '#D8E8F2'
const HONDO = '#E8F1F6'
const SONDAS = '#2F4F73'

const W = 360, H = 300
const INTERMAREAL = 24                                    // alto de la franja verde
const ROSA = { x: 292, y: 240, r: 44 }

/** Línea de costa corrida `dy` hacia abajo */
const costa = (dy: number) =>
  `M0 ${66 + dy}C110 ${44 + dy} 150 ${86 + dy} 214 ${72 + dy}S318 ${84 + dy} 360 ${62 + dy}`
const relleno = (dy: number) => `${costa(dy)}L${W} ${H + 40}L0 ${H + 40}Z`

/** Color de tinta para el puntaje (sobre papel claro) */
function tintaPuntaje(score: number) {
  return score >= 85 ? '#0F6B5C' : score >= 70 ? '#1F7A3A' : score >= 55 ? '#4D7C0F' : score >= 40 ? '#B45309' : '#B91C1C'
}
const TINTA_ESTADO = { bueno: '#0F6B5C', regular: '#B45309', malo: '#B91C1C' } as const

const kmh = (kts: number) => Math.round(kts * 1.852)
const hora = (ts: number) => new Date(ts).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })
const coma = (n: number, d = 2) => n.toFixed(d).replace('.', ',')

function grados(lat: number, lon: number) {
  const f = (v: number, pos: string, neg: string) => {
    const a = Math.abs(v), g = Math.floor(a), m = Math.round((a - g) * 60)
    return `${g}°${String(m).padStart(2, '0')}′${v >= 0 ? pos : neg}`
  }
  return `${f(lat, 'N', 'S')} ${f(lon, 'E', 'O')}`
}

/** Qué le hace el viento a quien mira hacia `rumbo` */
function vientoRelativo(desde: number, rumbo: number) {
  const d = ((desde - rumbo) % 360 + 540) % 360 - 180
  if (Math.abs(d) <= 45) return 'el viento te da de frente'
  if (Math.abs(d) >= 135) return 'viento de espalda, a favor para lanzar'
  return `viento de costado, desde la ${d > 0 ? 'derecha' : 'izquierda'}`
}

const CLAVE_BRUJULA = 'pesca:brujula'

// Rachas sobre el agua: una grilla más grande que la carta para que al girar no queden huecos
const RACHAS = Array.from({ length: 48 }, (_, i) => {
  const fila = Math.floor(i / 6), col = i % 6
  return { x: -210 + col * 76 + (fila % 2) * 38, y: -200 + fila * 50 + ((col * 17) % 23), retraso: ((i * 37) % 100) / 100 }
})

export interface DatosMareaCarta {
  altura: number | null
  minimo: number
  maximo: number
  sube: boolean | null
  proxima: { tipo: string; hora: string; altura_m: number } | null
}
export interface DatosVientoCarta { dirDeg: number; kts: number; rachaKts: number | null }

interface Props {
  score: number
  etiqueta: string
  condiciones: CondicionItem[]
  mejor: PuntajeHora | null
  lugar: { name: string; lat: number; lon: number }
  marea: DatosMareaCarta | null
  viento: DatosVientoCarta | null
  /** Solo se escucha la brújula mientras la carta está en pantalla */
  visible: boolean
  nowMs: number
  onDetalle: () => void
}

export function CartaPique({ score, etiqueta, condiciones, mejor, lugar, marea, viento, visible, nowMs, onDetalle }: Props) {
  const [brujula, setBrujula] = useState(() => {
    try { return localStorage.getItem(CLAVE_BRUJULA) !== '0' } catch { return true }
  })
  const rumbo = useRumbo(visible && brujula)
  // Si a los 3 s no llegó ninguna lectura, el teléfono no tiene brújula
  const [sinSensor, setSinSensor] = useState(false)
  useEffect(() => {
    if (!visible || !brujula || rumbo) return
    const t = setTimeout(() => setSinSensor(true), 3000)
    return () => clearTimeout(t)
  }, [visible, brujula, rumbo])
  const giro = rumbo?.acumulado ?? 0                       // cuánto gira la carta para que el norte sea el real

  function cambiarBrujula() {
    const v = !brujula
    setBrujula(v)
    try { localStorage.setItem(CLAVE_BRUJULA, v ? '1' : '0') } catch { /* sin almacenamiento */ }
  }

  // ── Marea: cuánto de la franja verde está tapada ──────────────────────────
  const hayMarea = marea?.altura != null && marea.maximo > marea.minimo
  const llenado = hayMarea ? Math.min(1, Math.max(0, (marea!.altura! - marea!.minimo) / (marea!.maximo - marea!.minimo))) : 1
  const bajaAgua = (1 - llenado) * INTERMAREAL

  // ── Viento ───────────────────────────────────────────────────────────────
  const haciaDonde = viento ? (viento.dirDeg + 180) % 360 : 0   // el viento sopla hacia acá
  const enPantalla = haciaDonde - giro                           // rumbo en la pantalla (0 = arriba)
  const calma = !viento || viento.kts < 2
  const duracion = viento ? Math.max(0.9, 5 - viento.kts * 0.22) : 4
  const intensidad = viento ? Math.min(1, 0.35 + viento.kts / 18) : 0
  const grosor = viento ? Math.min(4, 1.6 + viento.kts / 8) : 2

  const tinta = tintaPuntaje(score)
  const mejorDespues = mejor && mejor.ts > nowMs - 30 * 60_000 && mejor.score >= score + 3 ? mejor : null

  let leyendaBrujula: string
  if (!brujula) leyendaBrujula = 'Norte arriba · tocá la rosa para usar la brújula'
  else if (!rumbo) leyendaBrujula = sinSensor ? 'Sin brújula en este teléfono · norte arriba' : 'Buscando la brújula del teléfono…'
  else {
    const mira = `Mirás al ${degToCuadrante(rumbo.grados)}`
    leyendaBrujula = viento && !calma ? `${mira} · ${vientoRelativo(viento.dirDeg, rumbo.grados)}` : mira
  }

  return (
    <section className="rounded-3xl overflow-hidden ring-1 ring-black/40 shadow-[0_12px_32px_-14px_rgba(0,0,0,0.7)] font-carta"
             style={{ background: PAPEL, color: TINTA }}>
      <div className="relative w-full" style={{ aspectRatio: `${W} / ${H}` }}>
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 w-full h-full" aria-hidden="true">
          <defs>
            <clipPath id="carta-agua"><rect x="0" y={66 + INTERMAREAL + 22} width={W} height={H} /></clipPath>
          </defs>

          {/* Tierra, playa y agua */}
          <rect width={W} height={H} fill={TIERRA} />
          {hayMarea && <path d={relleno(0)} fill={SECO} />}
          <g className="carta-marea" style={{ transform: `translateY(${hayMarea ? bajaAgua : 0}px)` }}>
            <path d={relleno(0)} fill={SOMERO} />
          </g>
          <path d={relleno(72)} fill={MEDIO} />
          <path d={relleno(150)} fill={HONDO} />
          <path d={costa(40)} fill="none" stroke="#5B87AE" strokeWidth="1" strokeDasharray="6 3" />
          <path d={costa(72)} fill="none" stroke="#5B87AE" strokeWidth="1" />
          <path d={costa(150)} fill="none" stroke="#5B87AE" strokeWidth="1" />
          {hayMarea && <path d={costa(INTERMAREAL)} fill="none" stroke={TINTA} strokeWidth=".6" strokeDasharray="1.5 2.5" opacity=".6" />}
          <path d={costa(0)} fill="none" stroke={TINTA} strokeWidth="1.4" />

          {/* Sondajes (decorativos) */}
          <g fontFamily="Crimson Pro" fontStyle="italic" fontSize="11" fill={SONDAS}>
            <text x="186" y="116">1₈</text><text x="298" y="124">2</text><text x="176" y="170">3₄</text>
            <text x="230" y="198">5</text><text x="28" y="252">6</text><text x="152" y="262">7₂</text>
          </g>

          {/* Rachas de viento sobre el agua */}
          {!calma && (
            <g clipPath="url(#carta-agua)">
              <g transform={`translate(180 205) rotate(${enPantalla - 90})`} opacity={intensidad}>
                {RACHAS.map((r, i) => (
                  <g key={i} transform={`translate(${r.x} ${r.y})`}>
                    <line className="carta-racha" x1="0" y1="0" x2="16" y2="0" stroke="#3F6E99" strokeWidth="1.2" strokeLinecap="round"
                          style={{ animationDuration: `${duracion}s`, animationDelay: `${-r.retraso * duracion}s` }} />
                  </g>
                ))}
              </g>
            </g>
          )}

          {/* Marea, escrita sobre la tierra */}
          {hayMarea ? (
            <>
              <text x="16" y="24" fontFamily="Crimson Pro" fontStyle="italic" fontWeight="600" fontSize="15" fill={TINTA}>
                Marea {coma(marea!.altura!)} m {marea!.sube == null ? '' : marea!.sube ? '↑' : '↓'}
              </text>
              {marea!.proxima && (
                <text x="16" y="38" fontSize="9.5" fill="#4A5D78" letterSpacing=".02em">
                  {marea!.sube ? 'sube' : 'baja'} · {marea!.proxima.tipo === 'Pleamar' ? 'pleamar' : 'bajamar'} {marea!.proxima.hora} ({coma(marea!.proxima.altura_m, 1)} m)
                </text>
              )}
            </>
          ) : (
            <text x="16" y="26" fontFamily="Crimson Pro" fontStyle="italic" fontSize="14" fill={TINTA}>Sin marea en este lugar</text>
          )}

          {/* Tu lugar */}
          <circle cx="214" cy="72" r="4" fill={MAGENTA} />
          <path d="M214 72L228 50" stroke={MAGENTA} strokeWidth="1" />
          <text x="231" y="40" fontSize="9" fontWeight="600" fill={MAGENTA} letterSpacing=".1em">{lugar.name.toUpperCase().slice(0, 22)}</text>
          <text x="231" y="50" fontSize="8" fill={MAGENTA} opacity=".8">{grados(lugar.lat, lugar.lon)}</text>

          {/* Viento, junto a la rosa */}
          {viento ? (
            <>
              <text x="344" y="166" textAnchor="end" fontSize="11.5" fontWeight="700" fill={TINTA} paintOrder="stroke" stroke={HONDO} strokeWidth="3" strokeLinejoin="round" >
                {calma ? 'Calma' : `Viento del ${degToCuadrante(viento.dirDeg)} ${kmh(viento.kts)} km/h`}
              </text>
              {viento.rachaKts != null && viento.rachaKts > viento.kts && !calma && (
                <text x="344" y="179" textAnchor="end" fontSize="10" fill="#4A5D78" paintOrder="stroke" stroke={HONDO} strokeWidth="3" strokeLinejoin="round" >ráfagas {kmh(viento.rachaKts)}</text>
              )}
            </>
          ) : (
            <text x="344" y="172" textAnchor="end" fontSize="10" fill="#4A5D78">Sin datos de viento</text>
          )}

          {/* Rosa de los vientos: gira para que su norte sea el norte real */}
          <g transform={`translate(${ROSA.x} ${ROSA.y})`}>
            <g transform={`rotate(${-giro})`}>
              <circle r={ROSA.r} fill={PAPEL} fillOpacity=".35" stroke={MAGENTA} strokeWidth=".9" />
              <circle r={ROSA.r - 10} fill="none" stroke={MAGENTA} strokeWidth=".5" />
              {Array.from({ length: 36 }, (_, i) => (
                <line key={i} x1="0" y1={-ROSA.r} x2="0" y2={-ROSA.r + (i % 9 === 0 ? 7 : 3)}
                      stroke={MAGENTA} strokeWidth=".6" transform={`rotate(${i * 10})`} />
              ))}
              <path d="M0-38L5 0L0 38L-5 0Z" fill={MAGENTA} opacity=".35" />
              <path d="M-26 0L0 3.5L26 0L0-3.5Z" fill={MAGENTA} opacity=".2" />
              <text y="-26" textAnchor="middle" fontSize="9" fontWeight="700" fill={MAGENTA}>N</text>
              <text y="31" textAnchor="middle" fontSize="7.5" fill={TINTA} opacity=".7">S</text>
              <text x="28" y="3" textAnchor="middle" fontSize="7.5" fill={TINTA} opacity=".7">E</text>
              <text x="-28" y="3" textAnchor="middle" fontSize="7.5" fill={TINTA} opacity=".7">O</text>
              {viento && !calma && (
                <g transform={`rotate(${haciaDonde})`}>
                  <line x1="0" y1="30" x2="0" y2="-22" stroke={TINTA} strokeWidth={grosor} strokeLinecap="round" />
                  <path d="M0-34L-7-19L7-19Z" fill={TINTA} />
                </g>
              )}
            </g>
            {/* Hacia dónde mirás */}
            {rumbo && <path d={`M0 ${-ROSA.r - 2}L-5 ${-ROSA.r - 11}L5 ${-ROSA.r - 11}Z`} fill={TINTA} />}
          </g>

          <text x="16" y="289" fontFamily="Crimson Pro" fontStyle="italic" fontSize="11.5" fill={TINTA} paintOrder="stroke" stroke={HONDO} strokeWidth="3" strokeLinejoin="round" >{leyendaBrujula}</text>
        </svg>

        {/* Cartela con el puntaje */}
        <button type="button" onClick={onDetalle}
                className="absolute left-[4%] top-[31%] text-left px-4 pt-2.5 pb-2 press"
                style={{ background: PAPEL, border: `1px solid ${TINTA}`, boxShadow: `4px 4px 0 ${TINTA}` }}>
          <span className="block text-[9.5px] font-semibold tracking-[0.2em] uppercase text-[#4A5D78]">Índice de pique</span>
          <span className="flex items-baseline gap-1.5">
            <span className="font-carta-serif italic font-semibold text-[60px] leading-[0.95] tabular-nums">{score}</span>
            <span className="text-[12px] text-[#4A5D78]">/ 100</span>
          </span>
          <span className="block text-[13px] font-bold tracking-[0.06em]" style={{ color: tinta }}>{etiqueta}</span>
          <span className="block text-[11px] text-[#4A5D78] mt-0.5">
            {mejorDespues ? `Mejor a las ${hora(mejorDespues.ts)} (${mejorDespues.score})` : 'Ahora es lo mejor del día'}
          </span>
        </button>

        {/* Tocar la rosa prende o apaga la brújula */}
        <button type="button" onClick={cambiarBrujula}
                aria-label={brujula ? 'Apagar la brújula y dejar el norte arriba' : 'Usar la brújula del teléfono'}
                className="absolute rounded-full"
                style={{ left: `${(ROSA.x - 52) / W * 100}%`, top: `${(ROSA.y - 52) / H * 100}%`, width: `${104 / W * 100}%`, aspectRatio: '1' }} />
      </div>

      {/* Por qué: las tres condiciones */}
      <div className="flex items-center gap-3 px-4 py-3" style={{ borderTop: `1px solid ${TINTA}` }}>
        <ul className="flex-1 flex flex-wrap gap-x-3 gap-y-1">
          {condiciones.map(c => (
            <li key={c.label} className="flex items-center gap-1.5 text-[12.5px] font-medium leading-tight">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: TINTA_ESTADO[c.estado] }} />
              {c.label}
            </li>
          ))}
        </ul>
        <button type="button" onClick={onDetalle} className="shrink-0 text-[12px] font-semibold underline underline-offset-4 press">
          Detalle
        </button>
      </div>
    </section>
  )
}
