import { memo } from 'react'
import type { Aleta, EspecPez, FormaAleta, Marca } from './tipos'

/**
 * Renderizador paramétrico de peces en estilo "lámina de guía de campo":
 * cuerpo con sombreado, escamas, línea lateral, aletas con radios, ojo con
 * iris, opérculo, boca, barbillas y marcas propias de cada especie.
 */

type P = [number, number]

const AXIS = 110

// ── Utilidades geométricas ────────────────────────────────────

function rng(semilla: number) {
  let a = semilla >>> 0
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const f1 = (n: number) => Math.round(n * 10) / 10
const pt = (p: P) => `${f1(p[0])} ${f1(p[1])}`

/** Curva suave (Catmull-Rom → Bézier) que pasa por todos los puntos. */
function suave(pts: P[], mover = true): string {
  if (pts.length < 2) return ''
  let d = mover ? `M${pt(pts[0])}` : `L${pt(pts[0])}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${pt(c1)}, ${pt(c2)}, ${pt(p2)}`
  }
  return d
}

const linea = (pts: P[]) => 'M' + pts.map(pt).join(' L')
const lerp = (a: P, b: P, s: number): P => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]

// ── Modelo del cuerpo ─────────────────────────────────────────

function crearCuerpo(e: EspecPez) {
  const x0 = 200 - (e.largo + e.colaLargo * 0.9) / 2
  const L  = e.largo
  const curva = e.curvaCabeza ?? 1

  const perfil = (tt: number, pico: number) => {
    const t = Math.min(1, Math.max(0, tt))
    if (t <= pico) {
      const u = t / pico
      const base = e.hocico * 0.36
      return base + (1 - base) * Math.pow(Math.sin((u * Math.PI) / 2), curva)
    }
    const u = (t - pico) / (1 - pico)
    return e.pedunculo + (1 - e.pedunculo) * Math.pow(Math.cos((u * Math.PI) / 2), 1.15)
  }
  const arriba = (t: number) => e.alto * e.lomo * perfil(t, e.pico)
  const abajo  = (t: number) => e.alto * (1 - e.lomo) * perfil(t, e.picoVientre ?? e.pico)

  /** Punto dentro del cuerpo: t a lo largo, f de lomo (0) a vientre (1). */
  const P = (t: number, f: number): P => {
    const a = arriba(t), b = abajo(t)
    return [x0 + t * L, AXIS - a + f * (a + b)]
  }

  const puntaF = e.puntaF ?? (e.boca === 'inferior' ? 0.38 : e.boca === 'superior' ? 0.55 : 0.48)
  const h0 = arriba(0) + abajo(0)
  const punta: P = [x0 - Math.max(2, h0 * 0.28), AXIS - arriba(0) + puntaF * h0]

  const N = 44
  const ts = Array.from({ length: N + 1 }, (_, i) => i / N)
  const sup = ts.map(t => P(t, 0))
  const inf = ts.map(t => P(t, 1))

  const contornoSup = suave([punta, ...sup])
  const contornoInf = suave([...inf].reverse().concat([punta]))
  const relleno = `${suave([punta, ...sup])} ${suave([...inf].reverse().concat([punta]), false)} Z`

  return { x0, L, P, arriba, abajo, punta, contornoSup, contornoInf, relleno, x1: x0 + L }
}

type Cuerpo = ReturnType<typeof crearCuerpo>

// ── Aletas ────────────────────────────────────────────────────

const FORMAS: Record<FormaAleta, { h: (s: number) => number; inclin: number }> = {
  triangular: { h: s => s < 0.22 ? 0.3 + 0.7 * (s / 0.22) : 1 - 0.85 * Math.pow((s - 0.22) / 0.78, 0.8), inclin: 0.5 },
  falcada:    { h: s => s < 0.12 ? 0.35 + 0.65 * (s / 0.12) : 1 - 0.84 * Math.pow((s - 0.12) / 0.88, 0.5), inclin: 0.75 },
  redondeada: { h: s => 0.3 + 0.7 * Math.sin(Math.PI * (0.12 + 0.8 * s)), inclin: 0.3 },
  baja:       { h: s => s < 0.15 ? 0.55 + 0.45 * (s / 0.15) : 1 - 0.5 * ((s - 0.15) / 0.85), inclin: 0.35 },
  espinosa:   { h: s => s < 0.2 ? 0.45 + 0.55 * (s / 0.2) : 1 - 0.75 * ((s - 0.2) / 0.8), inclin: 0.35 },
}

function aleta(c: Cuerpo, a: Aleta, lado: 1 | -1) {
  // lado -1 = dorsal (hacia arriba), 1 = anal (hacia abajo)
  const forma = FORMAS[a.forma]
  const span = (a.hasta - a.desde) * c.L
  const n = Math.max(5, Math.round(span / (a.forma === 'espinosa' ? 7 : 4.5)))
  const bases: P[] = []
  const borde: P[] = []
  const puntas: P[] = []
  for (let i = 0; i <= n; i++) {
    const s = i / n
    const t = a.desde + s * (a.hasta - a.desde)
    const b = c.P(t, lado < 0 ? 0 : 1)
    const h = forma.h(s) * a.alto
    bases.push(b)
    puntas.push([b[0] + h * forma.inclin, b[1] + lado * h])
    // raíz un poco dentro del cuerpo para que no se vea la unión
    borde.push(c.P(t, lado < 0 ? 0.08 : 0.92))
  }
  let contorno: string
  if (a.forma === 'espinosa') {
    const pts: P[] = [borde[0]]
    for (let i = 0; i <= n; i++) {
      pts.push(puntas[i])
      if (i < n) {
        const m = lerp(puntas[i], puntas[i + 1], 0.5)
        const bm = lerp(bases[i], bases[i + 1], 0.5)
        pts.push(lerp(m, bm, 0.38))
      }
    }
    pts.push(borde[n])
    contorno = linea(pts) + ' Z'
  } else {
    contorno = suave([borde[0], ...puntas, borde[n]]) + ' Z'
  }
  const radios = puntas.map((p, i) => ({ d: `M${pt(bases[i])} L${pt(lerp(bases[i], p, 0.96))}`, grueso: a.espina && i === 0 }))
  return { contorno, radios }
}

function Radios({ radios, color, op = 0.45 }: { radios: { d: string; grueso?: boolean }[]; color: string; op?: number }) {
  return (
    <g stroke={color} strokeLinecap="round" fill="none">
      {radios.map((r, i) => (
        <path key={i} d={r.d} strokeWidth={r.grueso ? 2.6 : 0.8} strokeOpacity={r.grueso ? 0.85 : op} />
      ))}
    </g>
  )
}

// ── Cola ──────────────────────────────────────────────────────

function cola(c: Cuerpo, e: EspecPez) {
  const x1 = c.x1
  const ejeC = AXIS + (c.abajo(1) - c.arriba(1)) / 2
  const CL = e.colaLargo, CA = e.colaAlto
  const raizSup = c.P(0.93, 0.1)
  const raizInf = c.P(0.93, 0.9)
  const centro: P = [x1 - 4, ejeC]
  const sup: P = [x1 + CL, ejeC - CA]
  const inf: P = [x1 + CL, ejeC + CA]

  let borde: P[]
  switch (e.cola) {
    case 'horquilla': {
      const muesca: P = [x1 + CL * 0.36, ejeC]
      borde = [sup, lerp(sup, muesca, 0.33), lerp(sup, muesca, 0.66), muesca, lerp(muesca, inf, 0.33), lerp(muesca, inf, 0.66), inf]
      borde = borde.map((p, i) => i === 0 || i === 6 || i === 3 ? p : [p[0] - 3, p[1]] as P)
      break
    }
    case 'escotada': {
      const muesca: P = [x1 + CL * 0.78, ejeC]
      borde = [sup, lerp(sup, muesca, 0.5), muesca, lerp(muesca, inf, 0.5), inf]
      borde = borde.map((p, i) => i === 1 || i === 3 ? [p[0] - 2, p[1]] as P : p)
      break
    }
    case 'recta': {
      borde = [[x1 + CL * 0.94, ejeC - CA], [x1 + CL, ejeC - CA * 0.5], [x1 + CL * 1.01, ejeC], [x1 + CL, ejeC + CA * 0.5], [x1 + CL * 0.94, ejeC + CA]]
      break
    }
    case 'redonda': {
      borde = []
      for (let i = 0; i <= 10; i++) {
        const a = -Math.PI * 0.42 + (Math.PI * 0.84 * i) / 10
        borde.push([x1 + CL * 0.3 + CL * 0.7 * Math.cos(a), ejeC + CA * Math.sin(a)])
      }
      break
    }
    case 'tiburon': {
      borde = [
        [x1 + CL, ejeC - CA * 0.95],
        [x1 + CL * 0.96, ejeC - CA * 0.62],
        [x1 + CL * 0.78, ejeC - CA * 0.18],
        [x1 + CL * 0.62, ejeC - CA * 0.02],
        [x1 + CL * 0.5, ejeC + CA * 0.22],
        [x1 + CL * 0.42, ejeC + CA * 0.72],
        [x1 + CL * 0.2, ejeC + CA * 0.5],
      ]
      break
    }
  }
  const primero = borde[0], ultimo = borde[borde.length - 1]
  const cSup: P = [raizSup[0] + (primero[0] - raizSup[0]) * 0.45, raizSup[1] + (primero[1] - raizSup[1]) * 0.25]
  const cInf: P = [raizInf[0] + (ultimo[0] - raizInf[0]) * 0.45, raizInf[1] + (ultimo[1] - raizInf[1]) * 0.25]
  const contorno = `M${pt(raizSup)} Q${pt(cSup)} ${pt(primero)} ${suave(borde, false)} Q${pt(cInf)} ${pt(raizInf)} Z`

  const nR = 15
  const radios: { d: string }[] = []
  const muestras = muestrear(borde, nR)
  muestras.forEach((p, i) => {
    const s = i / (nR - 1)
    const raiz: P = [centro[0] + 2, ejeC + (s - 0.5) * (raizInf[1] - raizSup[1]) * 0.8]
    radios.push({ d: `M${pt(raiz)} Q${pt([raiz[0] + (p[0] - raiz[0]) * 0.55, raiz[1] + (p[1] - raiz[1]) * 0.35])} ${pt(lerp(raiz, p, 0.97))}` })
  })

  // franja central (dorado, pirá pitá)
  const mitadIdx = Math.floor(borde.length / 2)
  const franja = `M${pt([x1 - 10, ejeC - 4])} L${pt([borde[mitadIdx][0] + 2, borde[mitadIdx][1] - 4])} L${pt([borde[mitadIdx][0] + 2, borde[mitadIdx][1] + 4])} L${pt([x1 - 10, ejeC + 4])} Z`
  return { contorno, radios, borde: suave(borde), franja }
}

function muestrear(pts: P[], n: number): P[] {
  const seg: number[] = [0]
  for (let i = 1; i < pts.length; i++) seg.push(seg[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const total = seg[seg.length - 1]
  const out: P[] = []
  for (let k = 0; k < n; k++) {
    const d = (total * k) / (n - 1)
    let i = 1
    while (i < seg.length - 1 && seg[i] < d) i++
    const s = (d - seg[i - 1]) / (seg[i] - seg[i - 1] || 1)
    out.push(lerp(pts[i - 1], pts[i], s))
  }
  return out
}

// ── Aleta en abanico (pectoral / pélvica) ─────────────────────

function abanico(origen: P, largo: number, ancho: number, anguloDeg: number, n = 9) {
  const a = (anguloDeg * Math.PI) / 180
  const rot = ([x, y]: P): P => [origen[0] + x * Math.cos(a) - y * Math.sin(a), origen[1] + x * Math.sin(a) + y * Math.cos(a)]
  const puntas: P[] = []
  for (let i = 0; i <= n; i++) {
    const s = i / n
    const y = (s - 0.5) * ancho
    const x = largo * (0.55 + 0.45 * Math.sin(Math.PI * (0.15 + 0.7 * s))) * (1 - 0.25 * s)
    puntas.push(rot([x, y]))
  }
  const raiz1 = rot([0, -ancho * 0.12]), raiz2 = rot([0, ancho * 0.12])
  const contorno = `${suave([raiz1, ...puntas, raiz2])} Z`
  const radios = puntas.map(p => ({ d: `M${pt(origen)} L${pt(lerp(origen, p, 0.95))}` }))
  return { contorno, radios }
}

// ── Componente ────────────────────────────────────────────────

function oscurecer(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16)
  const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k)
  return `rgb(${Math.min(255, r)},${Math.min(255, g)},${Math.min(255, b)})`
}

function PezSVGBase({ e, id }: { e: EspecPez; id: string }) {
  const c = crearCuerpo(e)
  const C = e.colores
  const tinta = oscurecer(C.lomo, 0.45)
  const aletaColor = C.aletas
  const aletaBorde = oscurecer(C.aletas, 0.6)
  const opAletas = e.aletasOpacidad ?? 0.82
  const op = e.opérculo ?? 0.2
  const k = cola(c, e)

  const dorsales = e.dorsales.map(a => ({ a, g: aleta(c, a, -1) }))
  const anal = e.anal ? aleta(c, e.anal, 1) : null

  const pectOrigen = c.P(op + 0.035, e.pectoral.f ?? 0.62)
  const pect = abanico(pectOrigen, e.pectoral.largo, e.pectoral.ancho, e.pectoral.angulo)
  const pelv = e.pelvica ? abanico(c.P(e.pelvica.t, 0.9), e.pelvica.largo, e.pelvica.largo * 0.42, 62, 6) : null
  const pelvLejana = e.pelvica ? abanico(c.P(e.pelvica.t - 0.015, 0.86), e.pelvica.largo * 0.9, e.pelvica.largo * 0.38, 70, 5) : null

  const ojoC = c.P(e.ojoT ?? op * 0.48, e.ojoF ?? 0.34)
  const r = e.ojo

  // Recuadro de la vista (incluye aletas y barbillas)
  const maxDorsal = Math.max(0, ...e.dorsales.map(a => a.alto))
  const top = AXIS - e.alto * e.lomo - maxDorsal - 10
  const bottomExtra = Math.max(e.anal?.alto ?? 0, e.pelvica?.largo ?? 0, e.pectoral.largo * 0.6, e.barbas ? e.barbas.largo * 0.45 : 0, e.barbasMenton ? e.barbasMenton.largo + 4 : 0)
  const bottom = AXIS + e.alto * (1 - e.lomo) + bottomExtra + 16
  const left = c.punta[0] - 10 - (e.barbas ? e.barbas.largo * 0.08 : 0)
  const right = c.x1 + e.colaLargo + 10
  let vw = right - left, vh = bottom - top
  const ratio = 1.75
  let vx = left, vy = top
  if (vw / vh < ratio) { const nw = vh * ratio; vx -= (nw - vw) / 2; vw = nw }
  else { const nh = vw / ratio; vy -= (nh - vh) / 2; vh = nh }

  // Marcas
  const marcas = (e.marcas ?? []).map((m, i) => <MarcaSVG key={i} m={m} c={c} base={id} />)

  // Línea lateral
  const ll: P[] = []
  const llF = 0.36
  for (let t = op + 0.03; t <= 0.985; t += 0.02) ll.push(c.P(t, llF + (t - op) * 0.08))

  // Boca
  const boca = trazarBoca(c, e)

  return (
    <svg viewBox={`${f1(vx)} ${f1(vy)} ${f1(vw)} ${f1(vh)}`} preserveAspectRatio="xMidYMid meet" className="w-full h-full" aria-hidden>
      <defs>
        <linearGradient id={`${id}-cuerpo`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={oscurecer(C.lomo, 0.8)} />
          <stop offset={0.32} stopColor={C.lomo} />
          <stop offset={0.55} stopColor={C.flanco} />
          <stop offset={0.8} stopColor={C.vientre} />
          <stop offset="1" stopColor={oscurecer(C.vientre, 0.82)} />
        </linearGradient>
        <linearGradient id={`${id}-aleta-v`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={aletaColor} stopOpacity={opAletas * 0.7} />
          <stop offset="1" stopColor={aletaColor} stopOpacity={opAletas} />
        </linearGradient>
        <linearGradient id={`${id}-aleta-a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={aletaColor} stopOpacity={opAletas} />
          <stop offset="1" stopColor={aletaColor} stopOpacity={opAletas * 0.7} />
        </linearGradient>
        <linearGradient id={`${id}-cola`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={e.colores.cola ?? aletaColor} stopOpacity={opAletas} />
          <stop offset="1" stopColor={e.colores.cola ?? aletaColor} stopOpacity={opAletas * 0.75} />
        </linearGradient>
        <radialGradient id={`${id}-brillo`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-iris`} cx="0.4" cy="0.38" r="0.65">
          <stop offset="0" stopColor={C.iris ?? '#E9D9A6'} />
          <stop offset="0.7" stopColor={oscurecer(C.iris ?? '#E9D9A6', 0.7)} />
          <stop offset="1" stopColor={oscurecer(C.iris ?? '#E9D9A6', 0.35)} />
        </radialGradient>
        <linearGradient id={`${id}-cabeza`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.18" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-clip`}><path d={c.relleno} /></clipPath>
        <clipPath id={`${id}-clipcola`}><path d={k.contorno} /></clipPath>
        <filter id={`${id}-blur`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" /></filter>
        <filter id={`${id}-blur2`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.4" /></filter>
        <filter id={`${id}-sombra`} x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="7" /></filter>
        {e.escamas && (
          <pattern id={`${id}-escamas`} patternUnits="userSpaceOnUse" width={e.escamas.tam} height={e.escamas.tam * 0.9}>
            <Escamas w={e.escamas.tam} h={e.escamas.tam * 0.9} color={tinta} />
          </pattern>
        )}
        <linearGradient id={`${id}-mascara-esc`} gradientUnits="userSpaceOnUse"
                        x1={c.x0 + c.L * op} y1="0" x2={c.x0 + c.L * (op + 0.1)} y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <linearGradient id={`${id}-ped-g`} gradientUnits="userSpaceOnUse" x1={c.x1 - 12} y1="0" x2={c.x1 + 1} y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={`${id}-mask-ped`} maskUnits="userSpaceOnUse">
          <rect x={vx} y={vy} width={vw} height={vh} fill={`url(#${id}-ped-g)`} />
        </mask>
        <mask id={`${id}-mask-esc`} maskUnits="userSpaceOnUse">
          <rect x={vx} y={vy} width={vw} height={vh} fill={`url(#${id}-mascara-esc)`} />
        </mask>
      </defs>

      {/* Sombra en el fondo */}
      <ellipse cx={c.x0 + c.L * 0.5} cy={AXIS + e.alto * (1 - e.lomo) + bottomExtra * 0.5 + 8} rx={c.L * 0.45} ry={6}
               fill="#000" fillOpacity="0.35" filter={`url(#${id}-sombra)`} />

      {/* ── Detrás del cuerpo: cola, dorsales, anal, pélvica lejana ── */}
      <g>
        <path d={k.contorno} fill={`url(#${id}-cola)`} stroke={aletaBorde} strokeOpacity="0.5" strokeWidth="0.8" />
        <g clipPath={`url(#${id}-clipcola)`}>
          {e.colaBanda && <path d={k.franja} fill={e.colaBanda} fillOpacity="0.9" filter={`url(#${id}-blur2)`} />}
          <Radios radios={k.radios} color={aletaBorde} op={0.4} />
          {e.colaBorde && <path d={k.borde} fill="none" stroke={e.colaBorde} strokeWidth="7" strokeOpacity="0.85" />}
        </g>
      </g>
      {pelvLejana && <path d={pelvLejana.contorno} fill={aletaColor} fillOpacity={opAletas * 0.6} />}
      {dorsales.map(({ a, g }, i) => (
        <g key={i}>
          <path d={g.contorno} fill={a.color ?? `url(#${id}-aleta-v)`} stroke={aletaBorde} strokeOpacity="0.55" strokeWidth="0.8" strokeLinejoin="round" />
          <Radios radios={g.radios} color={aletaBorde} op={a.forma === 'espinosa' ? 0.75 : 0.42} />
        </g>
      ))}
      {anal && e.anal && (
        <g>
          <path d={anal.contorno} fill={e.anal.color ?? `url(#${id}-aleta-a)`} stroke={aletaBorde} strokeOpacity="0.55" strokeWidth="0.8" />
          <Radios radios={anal.radios} color={aletaBorde} />
        </g>
      )}
      {e.adiposa && <Adiposa c={c} a={e.adiposa} fill={C.lomo} />}
      {e.extras?.includes('filamentos') && e.pelvica && (
        <path d={(() => { const o = c.P(e.pelvica!.t, 0.92); return `M${pt(o)} C${pt([o[0] + 10, o[1] + 22])} ${pt([o[0] + 30, o[1] + 30])} ${pt([o[0] + 62, o[1] + 26])}` })()}
              fill="none" stroke={aletaColor} strokeWidth="1.6" strokeLinecap="round" />
      )}

      {/* ── Cuerpo ── (se funde en el pedúnculo para unirse a la cola) */}
      <g mask={`url(#${id}-mask-ped)`}>
      <path d={c.relleno} fill={`url(#${id}-cuerpo)`} />
      <g clipPath={`url(#${id}-clip)`}>
        {marcas}
        {e.escamas && (
          <rect x={vx} y={vy} width={vw} height={vh} fill={`url(#${id}-escamas)`} opacity={e.escamas.opacidad} mask={`url(#${id}-mask-esc)`} />
        )}
        {/* Volumen: luz arriba, sombra en el borde y en el vientre */}
        <ellipse cx={c.x0 + c.L * 0.42} cy={AXIS - e.alto * e.lomo * 0.35} rx={c.L * 0.42} ry={e.alto * 0.16} fill={`url(#${id}-brillo)`} />
        <path d={c.relleno} fill="none" stroke={tinta} strokeWidth="10" strokeOpacity="0.35" filter={`url(#${id}-blur)`} />
        <path d={`M${f1(c.x0 - 20)} ${f1(AXIS + e.alto)} L${f1(c.x1 + 20)} ${f1(AXIS + e.alto)}`} stroke="#000" strokeWidth={e.alto * 0.5} strokeOpacity="0.12" filter={`url(#${id}-blur)`} />
        {/* Cabeza algo más oscura */}
        <rect x={c.punta[0]} y={vy} width={c.L * (op + 0.02)} height={vh} fill={`url(#${id}-cabeza)`} />
        {/* Opérculo */}
        {!e.extras?.includes('branquias') && <Operculo c={c} op={op} color={tinta} />}
        {/* Línea lateral */}
        {ll.length > 2 && (
          <path d={suave(ll)} fill="none" stroke={C.lineaLateral ?? tinta} strokeWidth="1.1" strokeOpacity="0.55" strokeDasharray="2.2 1.6" />
        )}
        {e.extras?.includes('branquias') && <Branquias c={c} color={tinta} />}
      </g>
      <path d={c.contornoSup} fill="none" stroke={tinta} strokeOpacity="0.55" strokeWidth="1" />
      <path d={c.contornoInf} fill="none" stroke={tinta} strokeOpacity="0.35" strokeWidth="1" />
      <path d={c.contornoSup} fill="none" stroke="#fff" strokeOpacity="0.18" strokeWidth="0.6" transform="translate(0 1.2)" />
      </g>

      {e.extras?.includes('escudos') && <Escudos c={c} color={tinta} claro={C.flanco} />}
      {e.extras?.includes('aserrado') && <Aserrado c={c} color={oscurecer(C.vientre, 0.7)} />}

      {/* ── Delante del cuerpo ── */}
      {pelv && (
        <g>
          <path d={pelv.contorno} fill={aletaColor} fillOpacity={opAletas} stroke={aletaBorde} strokeOpacity="0.5" strokeWidth="0.7" />
          <Radios radios={pelv.radios} color={aletaBorde} />
        </g>
      )}
      <g>
        <path d={pect.contorno} fill={aletaColor} fillOpacity={opAletas * 0.85} stroke={aletaBorde} strokeOpacity="0.5" strokeWidth="0.7" />
        <Radios radios={pect.radios.map((rr, i) => ({ ...rr, grueso: i === 0 && !!e.dorsales[0]?.espina }))} color={aletaBorde} />
      </g>

      {/* Boca */}
      {boca.labio && <path d={boca.labio} fill={oscurecer(C.flanco, 0.9)} stroke={tinta} strokeOpacity="0.5" strokeWidth="0.8" />}
      <path d={boca.d} fill="none" stroke={tinta} strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.85" />
      <path d={boca.d} fill="none" stroke="#fff" strokeWidth="0.6" strokeOpacity="0.3" transform="translate(0 1.4)" />
      {boca.dientes && <path d={boca.dientes} fill="#F4F1E8" stroke={tinta} strokeWidth="0.4" strokeOpacity="0.6" />}
      {/* Narina */}
      <ellipse cx={c.punta[0] + (ojoC[0] - c.punta[0]) * 0.5} cy={ojoC[1] - r * 0.2} rx={1.4} ry={1} fill={tinta} fillOpacity="0.6" />

      {/* Barbillas */}
      {e.barbas && <Barbas c={c} e={e} color={oscurecer(C.aletas, 0.75)} />}
      {e.barbasMenton && <BarbasMenton c={c} n={e.barbasMenton.n} largo={e.barbasMenton.largo} color={oscurecer(C.vientre, 0.75)} />}

      {/* Ojo(s) */}
      <Ojo id={id} centro={ojoC} r={r} almendra={e.ojoAlmendra} />
      {e.ojo2 && <Ojo id={id} centro={c.P(e.ojo2.t, e.ojo2.f)} r={r * 0.95} />}
    </svg>
  )
}

export const PezSVG = memo(PezSVGBase)

// ── Piezas ────────────────────────────────────────────────────

function Escamas({ w, h, color }: { w: number; h: number; color: string }) {
  const rx = w * 0.55, ry = h * 0.55
  const arco = (x: number, y: number) => `M${f1(x)} ${f1(y - h / 2)} A ${f1(rx)} ${f1(ry)} 0 0 1 ${f1(x)} ${f1(y + h / 2)}`
  return (
    <g fill="none">
      <path d={[arco(0, h / 2), arco(w, h / 2), arco(w / 2, 0), arco(w / 2, h)].join(' ')} stroke={color} strokeWidth="0.7" strokeOpacity="0.9" />
      <path d={[arco(1, h / 2), arco(w + 1, h / 2), arco(w / 2 + 1, 0), arco(w / 2 + 1, h)].join(' ')} stroke="#fff" strokeWidth="0.5" strokeOpacity="0.35" />
    </g>
  )
}

function Operculo({ c, op, color }: { c: Cuerpo; op: number; color: string }) {
  const a = c.P(op - 0.01, 0.1), b = c.P(op + 0.03, 0.5), d = c.P(op - 0.005, 0.95)
  const pa = c.P(op - 0.06, 0.25), pb = c.P(op - 0.045, 0.6), pd = c.P(op - 0.07, 0.92)
  return (
    <g fill="none" strokeLinecap="round">
      <path d={`M${pt(a)} Q${pt([b[0] + 6, b[1] - 10])} ${pt(b)} T${pt(d)}`} stroke={color} strokeWidth="5" strokeOpacity="0.18" />
      <path d={`M${pt(a)} Q${pt([b[0] + 6, b[1] - 10])} ${pt(b)} T${pt(d)}`} stroke={color} strokeWidth="1.5" strokeOpacity="0.6" />
      <path d={`M${pt([a[0] + 1.5, a[1]])} Q${pt([b[0] + 7.5, b[1] - 10])} ${pt([b[0] + 1.5, b[1]])} T${pt([d[0] + 1.5, d[1]])}`} stroke="#fff" strokeWidth="0.7" strokeOpacity="0.3" />
      <path d={`M${pt(pa)} Q${pt([pb[0] + 4, pb[1] - 6])} ${pt(pb)} T${pt(pd)}`} stroke={color} strokeWidth="0.9" strokeOpacity="0.35" />
    </g>
  )
}

function Ojo({ id, centro, r, almendra }: { id: string; centro: P; r: number; almendra?: boolean }) {
  const [x, y] = centro
  if (almendra) {
    return (
      <g>
        <ellipse cx={x} cy={y} rx={r * 1.35} ry={r * 0.8} fill="#0A0F14" fillOpacity="0.35" />
        <ellipse cx={x} cy={y} rx={r * 1.1} ry={r * 0.62} fill={`url(#${id}-iris)`} />
        <ellipse cx={x} cy={y} rx={r * 0.35} ry={r * 0.58} fill="#05080B" />
        <ellipse cx={x - r * 0.35} cy={y - r * 0.25} rx={r * 0.22} ry={r * 0.14} fill="#fff" fillOpacity="0.85" />
      </g>
    )
  }
  return (
    <g>
      <circle cx={x} cy={y} r={r * 1.32} fill="#0A0F14" fillOpacity="0.22" />
      <circle cx={x} cy={y} r={r * 1.12} fill="#fff" fillOpacity="0.12" />
      <circle cx={x} cy={y} r={r} fill={`url(#${id}-iris)`} stroke="#0A0F14" strokeOpacity="0.6" strokeWidth="0.8" />
      <circle cx={x + r * 0.06} cy={y + r * 0.04} r={r * 0.56} fill="#05080B" />
      <ellipse cx={x - r * 0.3} cy={y - r * 0.32} rx={r * 0.24} ry={r * 0.17} fill="#fff" fillOpacity="0.9" />
      <circle cx={x + r * 0.28} cy={y + r * 0.3} r={r * 0.08} fill="#fff" fillOpacity="0.5" />
    </g>
  )
}

function Adiposa({ c, a, fill }: { c: Cuerpo; a: { t: number; largo: number; alto: number }; fill: string }) {
  const p0 = c.P(a.t, 0.12), p1 = c.P(a.t + a.largo, 0.12)
  const top0 = c.P(a.t + a.largo * 0.3, 0), top1 = c.P(a.t + a.largo * 0.85, 0)
  const d = `M${pt(p0)} C${pt([top0[0], top0[1] - a.alto * 1.2])} ${pt([top1[0], top1[1] - a.alto * 1.1])} ${pt([p1[0] + a.alto * 0.4, p1[1] - a.alto * 0.2])} L${pt(p1)} Z`
  return <path d={d} fill={fill} fillOpacity="0.9" stroke="#000" strokeOpacity="0.25" strokeWidth="0.8" />
}

function trazarBoca(c: Cuerpo, e: EspecPez): { d: string; labio?: string; dientes?: string } {
  const bl = e.bocaLargo ?? 0.07
  const T = c.punta
  let d: string, fin: P
  if (e.boca === 'inferior') {
    const ini = c.P(0.015, 0.82)
    fin = c.P(bl + 0.01, 0.74)
    d = `M${pt([T[0] + 3, ini[1] - 2])} Q${pt([ini[0] + 4, ini[1] + 3])} ${pt(fin)}`
  } else if (e.boca === 'superior') {
    fin = c.P(bl, 0.68)
    d = `M${pt([T[0] + 1, T[1] - 1])} Q${pt([T[0] + (fin[0] - T[0]) * 0.4, T[1] + 4])} ${pt(fin)}`
  } else {
    fin = c.P(bl, 0.6)
    d = `M${pt([T[0] + 1, T[1]])} Q${pt([T[0] + (fin[0] - T[0]) * 0.5, T[1] + 2])} ${pt(fin)}`
  }
  const out: { d: string; labio?: string; dientes?: string } = { d }
  if (e.extras?.includes('labios')) {
    out.labio = `M${pt([T[0] + 2, T[1] - 3])} C${pt([T[0] - 3.5, T[1] - 3])} ${pt([T[0] - 3.5, T[1] + 5])} ${pt([T[0] + 2.5, T[1] + 4.5])} Z`
  }
  const largos = e.extras?.includes('colmillosLargos')
  const cols = e.extras?.includes('colmillos')
  const dientes = e.extras?.includes('dientes')
  if (largos || cols || dientes) {
    const n = dientes ? 6 : 3
    const tri: string[] = []
    for (let i = 0; i < n; i++) {
      const s = (i + 0.6) / (n + 0.8)
      const p = lerp([T[0] + 2, T[1]], fin, s)
      const h = largos && i === 0 ? 9 : dientes ? 3.2 : 3.6
      const w = dientes ? 1.8 : 1.4
      // dientes hacia arriba desde la mandíbula inferior
      tri.push(`M${pt([p[0] - w, p[1] + 0.5])} L${pt([p[0], p[1] - h])} L${pt([p[0] + w, p[1] + 0.5])} Z`)
      if (cols && !largos && i === 0) tri.push(`M${pt([p[0] + 3, p[1] - 0.5])} L${pt([p[0] + 4.5, p[1] + 4])} L${pt([p[0] + 6, p[1] - 0.5])} Z`)
    }
    out.dientes = tri.join(' ')
  }
  return out
}

function Barbas({ c, e, color }: { c: Cuerpo; e: EspecPez; color: string }) {
  const b = e.barbas!
  const L = b.largo
  const max = c.P(0.035, 0.55)
  const chin1 = c.P(0.05, 0.94), chin2 = c.P(0.09, 0.98)
  const paths: { d: string; w: number; o: number }[] = [
    // maxilar (la más larga) — lado cercano y lejano
    { d: `M${pt(max)} C${pt([max[0] - L * 0.12, max[1] + L * 0.05])} ${pt([max[0] + L * 0.25, max[1] + L * 0.32])} ${pt([max[0] + L * 0.85, max[1] + L * 0.36])}`, w: 2, o: 0.95 },
    { d: `M${pt([max[0] + 2, max[1] - 2])} C${pt([max[0] - L * 0.1, max[1] - L * 0.12])} ${pt([max[0] + L * 0.2, max[1] - L * 0.2])} ${pt([max[0] + L * 0.7, max[1] - L * 0.08])}`, w: 1.5, o: 0.5 },
  ]
  if (b.pares >= 2) paths.push({ d: `M${pt(chin1)} C${pt([chin1[0] - 4, chin1[1] + L * 0.12])} ${pt([chin1[0] + L * 0.12, chin1[1] + L * 0.26])} ${pt([chin1[0] + L * 0.4, chin1[1] + L * 0.3])}`, w: 1.3, o: 0.85 })
  if (b.pares >= 3) paths.push({ d: `M${pt(chin2)} C${pt([chin2[0] - 2, chin2[1] + L * 0.1])} ${pt([chin2[0] + L * 0.1, chin2[1] + L * 0.22])} ${pt([chin2[0] + L * 0.32, chin2[1] + L * 0.25])}`, w: 1.2, o: 0.75 })
  return (
    <g fill="none" stroke={color} strokeLinecap="round">
      {paths.map((p, i) => <path key={i} d={p.d} strokeWidth={p.w} strokeOpacity={p.o} />)}
    </g>
  )
}

function BarbasMenton({ c, n, largo, color }: { c: Cuerpo; n: number; largo: number; color: string }) {
  const out: string[] = []
  for (let i = 0; i < n; i++) {
    const t = 0.03 + (0.15 * i) / Math.max(1, n - 1)
    const o = c.P(t, 0.97)
    const l = largo * (0.75 + 0.25 * Math.sin((i / Math.max(1, n - 1)) * Math.PI))
    out.push(`M${pt(o)} Q${pt([o[0] - 1, o[1] + l * 0.6])} ${pt([o[0] + l * 0.3, o[1] + l])}`)
  }
  return <path d={out.join(' ')} fill="none" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
}

function Branquias({ c, color }: { c: Cuerpo; color: string }) {
  const out: string[] = []
  for (let i = 0; i < 5; i++) {
    const t = 0.17 + i * 0.022
    const a = c.P(t, 0.36), b = c.P(t + 0.006, 0.66)
    out.push(`M${pt(a)} Q${pt([a[0] + 3, (a[1] + b[1]) / 2])} ${pt(b)}`)
  }
  return <path d={out.join(' ')} fill="none" stroke={color} strokeWidth="1.2" strokeOpacity="0.6" strokeLinecap="round" />
}

function Escudos({ c, color, claro }: { c: Cuerpo; color: string; claro: string }) {
  const out = []
  for (let i = 0; i < 26; i++) {
    const t = 0.24 + i * 0.028
    if (t > 0.97) break
    const [x, y] = c.P(t, 0.4 + (t - 0.24) * 0.08)
    const s = 7.5 * (1 - (t - 0.24) * 0.55)
    out.push(
      <g key={i}>
        <path d={`M${f1(x - s)} ${f1(y)} L${f1(x)} ${f1(y - s * 0.95)} L${f1(x + s * 0.9)} ${f1(y)} L${f1(x)} ${f1(y + s * 0.95)} Z`} fill={claro} fillOpacity="0.9" stroke={color} strokeWidth="0.8" strokeOpacity="0.8" />
        <path d={`M${f1(x - s * 0.2)} ${f1(y - 1.4)} L${f1(x + s * 1.35)} ${f1(y)} L${f1(x - s * 0.2)} ${f1(y + 1.4)} Z`} fill={color} fillOpacity="0.85" />
      </g>,
    )
  }
  return <g>{out}</g>
}

function Aserrado({ c, color }: { c: Cuerpo; color: string }) {
  const out: string[] = []
  for (let t = 0.3; t < 0.64; t += 0.022) {
    const a = c.P(t, 1), b = c.P(t + 0.011, 1)
    out.push(`M${pt([a[0], a[1] - 0.5])} L${pt([b[0] + 2, b[1] + 3])} L${pt([b[0] + 4, b[1] - 0.5])}`)
  }
  return <path d={out.join(' ')} fill={color} fillOpacity="0.75" />
}

// ── Marcas ────────────────────────────────────────────────────

function MarcaSVG({ m, c, base }: { m: Marca; c: Cuerpo; base: string }) {
  const op = m.opacidad ?? 0.8
  switch (m.tipo) {
    case 'banda': {
      const t0 = m.t0 ?? 0.1, t1 = m.t1 ?? 1
      const sup: P[] = [], inf: P[] = []
      for (let t = t0; t <= t1 + 1e-6; t += 0.02) { sup.push(c.P(t, m.f0)); inf.push(c.P(t, m.f1)) }
      const d = `${suave(sup)} L${pt(inf[inf.length - 1])} ${suave([...inf].reverse(), false)} Z`
      return (
        <g>
          <path d={d} fill={m.color} fillOpacity={op} />
          <path d={d} fill="#fff" fillOpacity={op * 0.25} transform="translate(0 -1)" />
          {m.borde && <path d={suave(sup)} fill="none" stroke={m.borde} strokeWidth="1.3" strokeOpacity="0.8" />}
          {m.borde && <path d={suave(inf)} fill="none" stroke={m.borde} strokeWidth="0.6" strokeOpacity="0.35" />}
        </g>
      )
    }
    case 'lineas': {
      const t0 = m.t0 ?? 0.15, t1 = m.t1 ?? 1
      const inc = m.inclinacion ?? 0
      const out: string[] = []
      const extra = Math.abs(inc) > 0 ? Math.ceil(m.n * Math.abs(inc) * 1.2) : 0
      for (let i = -extra; i < m.n; i++) {
        const fi = m.f0 + ((m.f1 - m.f0) * i) / Math.max(1, m.n - 1)
        const pts: P[] = []
        for (let t = t0; t <= t1 + 1e-6; t += 0.025) pts.push(c.P(t, fi + inc * (t - t0)))
        out.push(suave(pts))
      }
      return <path d={out.join(' ')} fill="none" stroke={m.color} strokeOpacity={op} strokeWidth={m.grosor ?? 1.2}
                   strokeDasharray={m.punteada ? '1.4 2.6' : undefined} strokeLinecap="round" />
    }
    case 'barras': {
      const f0 = m.f0 ?? 0, f1v = m.f1 ?? 1
      const inc = m.inclinacion ?? 0
      const out: string[] = []
      for (let i = 0; i < m.n; i++) {
        const t = m.t0 + ((m.t1 - m.t0) * (i + 0.5)) / m.n
        const w = m.ancho / c.L / 2
        const a = c.P(t - w + inc * 0.05, f0), b = c.P(t + w + inc * 0.05, f0)
        const d2 = c.P(t + w - inc * 0.05, f1v), e2 = c.P(t - w - inc * 0.05, f1v)
        out.push(`M${pt(a)} L${pt(b)} L${pt(d2)} L${pt(e2)} Z`)
      }
      return <path d={out.join(' ')} fill={m.color} fillOpacity={op} filter={m.difusa ? `url(#${base}-${m.ancho < 6 ? 'blur2' : 'blur'})` : undefined} />
    }
    case 'puntos':
    case 'manchas': {
      const rand = rng(m.semilla ?? 7)
      const out = []
      for (let i = 0; i < m.n; i++) {
        const t = m.t0 + rand() * (m.t1 - m.t0)
        const f = m.f0 + rand() * (m.f1 - m.f0)
        const [x, y] = c.P(t, f)
        const rr = m.r * (0.6 + rand() * 0.7)
        if (m.tipo === 'puntos') out.push(<circle key={i} cx={f1(x)} cy={f1(y)} r={f1(rr)} />)
        else out.push(<ellipse key={i} cx={f1(x)} cy={f1(y)} rx={f1(rr * (1 + rand()))} ry={f1(rr * (0.6 + rand() * 0.5))}
                               transform={`rotate(${Math.round(rand() * 180)} ${f1(x)} ${f1(y)})`} />)
      }
      return <g fill={m.color} fillOpacity={op} filter={m.tipo === 'manchas' ? `url(#${base}-blur2)` : undefined}>{out}</g>
    }
    case 'mancha': {
      const [x, y] = c.P(m.t, m.f)
      return <ellipse cx={x} cy={y} rx={m.rx} ry={m.ry ?? m.rx} fill={m.color} fillOpacity={op} filter={`url(#${base}-blur2)`} />
    }
  }
}
