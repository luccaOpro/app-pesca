// Conceptos de ícono de Pique (en evaluación). Grilla 108×108; zona segura r=33.
// Los peces salen de scripts/assets/peces-icono.json (npx tsx scripts/render-peces.tsx dorado).
import fs from 'fs'

const PECES = JSON.parse(fs.readFileSync(new URL('./assets/peces-icono.json', import.meta.url)))
let UID = 0

/** Inserta el dorado (u otro) centrado en (cx,cy), largo L, ángulo en grados, mirando a la derecha */
export function pez({ id = 'dorado', cx, cy, L, ang = 0, filtro = '', opacidad = 1, clip = '' }) {
  const u = `f${++UID}`
  let s = PECES[id]
    .replace(/<ellipse[^>]*filter="url\(#p\w+-sombra\)"[^>]*>(<\/ellipse>)?/, '')
    .replace(/id="p(\w+)-/g, `id="${u}$1-`).replace(/url\(#p(\w+)-/g, `url(#${u}$1-`)
    .replace(' class="w-full h-full" aria-hidden="true"', '')
  const [vx, vy, vw, vh] = s.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number)
  const k = L / vw
  const w = vw * k, h = vh * k
  // centro del cuerpo dentro del viewBox (el dibujo está algo corrido hacia arriba)
  const ccx = (vx + vw * 0.52) * k - vx * k, ccy = (vy + vh * 0.5) * k - vy * k
  s = s.replace('<svg ', `<svg x="${-ccx}" y="${-ccy}" width="${w}" height="${h}" `)
  return `<g ${clip ? `clip-path="url(#${clip})"` : ''} opacity="${opacidad}"><g transform="translate(${cx} ${cy}) rotate(${ang}) scale(-1 1)" ${filtro ? `filter="url(#${filtro})"` : ''}>${s}</g></g>`
}

const lerp = (a, b, t) => a + (b - a) * t
function mezcla(c1, c2, t) {
  const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
  const a = p(c1), b = p(c2)
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join('')
}

// ─────────────────────────────────────────────────────────────
// 1. Salto del dorado
// ─────────────────────────────────────────────────────────────
const CIELOS = [
  ['#2B3644', '#56636F', '#1C2A36'],   // tormentoso
  ['#24405F', '#7A97AE', '#18334A'],
  ['#1B4F7D', '#9FC8DE', '#124663'],
  ['#1B3F72', '#F2B26C', '#123F5C'],
  ['#2A1E58', '#FF9A52', '#173F5A'],   // atardecer dorado
]
export function salto(n /* 1..5 */) {
  const u = `s${++UID}`
  const [c0, c1, agua] = CIELOS[n - 1]
  const t = (n - 1) / 4
  const hor = 70                                 // línea del agua
  const sol = n >= 2 ? `<circle cx="78" cy="${lerp(60, 40, t)}" r="${lerp(7, 13, t)}" fill="url(#${u}sol)"/>` : ''
  const nubes = n <= 2 ? `<g fill="#fff" opacity="${n === 1 ? .22 : .14}"><ellipse cx="30" cy="26" rx="26" ry="8"/><ellipse cx="80" cy="18" rx="30" ry="7"/><ellipse cx="62" cy="34" rx="22" ry="6"/></g>` : ''
  // Posición del pez: más alto cuanto mejor el pique
  const cx = 52, cy = lerp(76, 50, t), ang = lerp(-10, -32, t), L = 76
  // La salpicadura va donde la cola corta el agua (o debajo de la cola si ya salió)
  const rad = ang * Math.PI / 180
  const colaX = cx - Math.cos(rad) * L * 0.42
  const sx = Math.max(16, Math.min(70, colaX))
  const gotas = Array.from({ length: n + 1 }, (_, i) => {
    const a = -150 + i * (120 / Math.max(1, n)), r = lerp(4, 13, t) + (i % 2) * 3
    const x = sx + Math.cos(a * Math.PI / 180) * r, y = hor - 1 + Math.sin(a * Math.PI / 180) * r * .9
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.1 + (i % 3) * .5).toFixed(1)}" fill="#fff" opacity=".9"/>`
  }).join('')
  return `<defs>
    <linearGradient id="${u}cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient>
    <linearGradient id="${u}agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mezcla(agua, c1, .35)}"/><stop offset="1" stop-color="${mezcla(agua, '#000000', .35)}"/></linearGradient>
    <radialGradient id="${u}sol"><stop offset="0" stop-color="#FFF6D8"/><stop offset=".55" stop-color="${n >= 4 ? '#FFC870' : '#FFF0C0'}"/><stop offset="1" stop-color="${n >= 4 ? '#FF9A52' : '#FFE6A0'}" stop-opacity="${n >= 4 ? 1 : .6}"/></radialGradient>
    <clipPath id="${u}arriba"><rect width="108" height="${hor}"/></clipPath>
    <clipPath id="${u}abajo"><rect y="${hor}" width="108" height="${108 - hor}"/></clipPath>
  </defs>
  <rect width="108" height="108" fill="url(#${u}cielo)"/>
  ${sol}${nubes}
  <rect y="${hor}" width="108" height="${108 - hor}" fill="url(#${u}agua)"/>
  ${n >= 3 ? `<g fill="#FFE2A8" opacity="${lerp(.25, .6, t)}"><rect x="70" y="${hor + 3}" width="16" height="1.4" rx=".7"/><rect x="73" y="${hor + 8}" width="10" height="1.2" rx=".6"/><rect x="75" y="${hor + 13}" width="6" height="1" rx=".5"/></g>` : ''}
  ${pez({ cx, cy, L, ang, clip: `${u}abajo`, opacidad: .28 })}
  ${pez({ cx, cy, L, ang, clip: `${u}arriba` })}
  <path d="M0 ${hor}H108" stroke="#fff" stroke-opacity=".35" stroke-width=".8"/>
  <ellipse cx="${sx}" cy="${hor + 1}" rx="${lerp(8, 18, t)}" ry="${lerp(1.6, 3, t)}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"/>
  ${gotas}`
}

// ─────────────────────────────────────────────────────────────
// 2. Corcho: el flotador se hunde con el pique
// ─────────────────────────────────────────────────────────────
export function corcho(n) {
  const u = `c${++UID}`
  const t = (n - 1) / 4
  const hunde = lerp(0, 17, t)         // cuánto se hunde
  const incl = lerp(0, 22, t)
  const cx = 54, base = 64             // donde toca el agua
  const anillos = Array.from({ length: n - 1 }, (_, i) =>
    `<ellipse cx="${cx}" cy="${base + 1}" rx="${10 + i * 9}" ry="${(10 + i * 9) * .32}" fill="none" stroke="#CFF7F1" stroke-opacity="${(.75 - i * .17).toFixed(2)}" stroke-width="${(1.6 - i * .25).toFixed(2)}"/>`).join('')
  // Flotador: antena + capuchón rojo + cuerpo blanco con forma de gota (sobre el agua)
  const flot = `<g transform="translate(${cx} ${base + hunde}) rotate(${incl})">
      <rect x="-1.1" y="-44" width="2.2" height="14" rx="1.1" fill="#FF5A3C"/>
      <rect x="-1.1" y="-44" width="2.2" height="4" rx="1.1" fill="#FFE3D8"/>
      <path d="M0-32C7-32 10-22 10-14 10-4 5 4 0 8-5 4-10-4-10-14-10-22-7-32 0-32Z" fill="url(#${u}blanco)"/>
      <path d="M0-32C7-32 10-22 10-14H-10C-10-22-7-32 0-32Z" fill="url(#${u}rojo)"/>
      <path d="M-10-14H10" stroke="#7A1E10" stroke-opacity=".35" stroke-width="1"/>
      <ellipse cx="-4.2" cy="-22" rx="2" ry="5.5" fill="#fff" opacity=".55"/>
    </g>`
  const gotas = n >= 4 ? Array.from({ length: n === 5 ? 7 : 4 }, (_, i) => {
    const a = (-160 + i * (140 / (n === 5 ? 6 : 3))) * Math.PI / 180
    const r = 13 + (i % 2) * 4
    return `<circle cx="${(cx + Math.cos(a) * r).toFixed(1)}" cy="${(base - 4 + Math.sin(a) * r * .7).toFixed(1)}" r="${(1 + (i % 3) * .45).toFixed(1)}" fill="#fff"/>`
  }).join('') : ''
  return `<defs>
    <radialGradient id="${u}agua" cx=".5" cy=".62" r=".75"><stop offset="0" stop-color="#1E8A93"/><stop offset=".55" stop-color="#12556E"/><stop offset="1" stop-color="#0A2A40"/></radialGradient>
    <linearGradient id="${u}luz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFD48A" stop-opacity=".55"/><stop offset=".45" stop-color="#FFD48A" stop-opacity="0"/></linearGradient>
    <linearGradient id="${u}rojo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FF7A55"/><stop offset=".45" stop-color="#E8381E"/><stop offset="1" stop-color="#9C1E0E"/></linearGradient>
    <linearGradient id="${u}blanco" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#EDEFF0"/><stop offset="1" stop-color="#B9C3C9"/></linearGradient>
    <clipPath id="${u}sobre"><rect width="108" height="${base + 1}"/></clipPath>
    <clipPath id="${u}bajo"><rect y="${base + 1}" width="108" height="${107 - base}"/></clipPath>
  </defs>
  <rect width="108" height="108" fill="url(#${u}agua)"/>
  <rect width="108" height="108" fill="url(#${u}luz)"/>
  <g fill="none" stroke="#9FE6DD" stroke-opacity=".12" stroke-width="1.2"><path d="M6 30q10-4 20 0t20 0"/><path d="M60 22q10-4 20 0t20 0"/><path d="M8 92q10-4 20 0t20 0"/><path d="M64 96q10-4 20 0t20 0"/></g>
  <path d="M${cx + 1} ${base - 30} L112 -6" stroke="#E8F4F2" stroke-opacity=".55" stroke-width=".7"/>
  ${anillos}
  <g clip-path="url(#${u}bajo)" opacity=".35">${flot}</g>
  <g clip-path="url(#${u}sobre)">${flot}</g>
  <ellipse cx="${cx}" cy="${base + 1}" rx="${lerp(7, 9, t)}" ry="2.2" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.2"/>
  ${gotas}`
}

// ─────────────────────────────────────────────────────────────
// 3. Medidor premium: 5 segmentos con brillo y el dorado centrado
// ─────────────────────────────────────────────────────────────
const COLORES = ['#F87171', '#FBBF24', '#A3E635', '#4ADE80', '#2DD4BF']
export function medidor(n) {
  const u = `m${++UID}`
  const C = 54, r = 27, g0 = -130, g1 = 130, gap = 21, paso = (g1 - g0) / 5
  const pt = (g, rr = r) => [C + rr * Math.sin(g * Math.PI / 180), C - rr * Math.cos(g * Math.PI / 180)]
  const arco = (a, b, rr = r) => { const [x0, y0] = pt(a, rr), [x1, y1] = pt(b, rr); return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${rr} ${rr} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}` }
  const col = COLORES[n - 1]
  let segs = ''
  for (let i = 0; i < 5; i++) {
    const a = g0 + i * paso + gap / 2, b = g0 + (i + 1) * paso - gap / 2
    const on = i < n
    segs += on
      ? `<path d="${arco(a, b)}" stroke="${col}" stroke-width="8" stroke-linecap="round" fill="none" filter="url(#${u}glow)"/><path d="${arco(a, b)}" stroke="url(#${u}brillo)" stroke-width="8" stroke-linecap="round" fill="none"/>`
      : `<path d="${arco(a, b)}" stroke="#1B3550" stroke-width="8" stroke-linecap="round" fill="none"/><path d="${arco(a, b)}" stroke="#000" stroke-opacity=".25" stroke-width="3" stroke-linecap="round" fill="none" transform="translate(0 1)"/>`
  }
  return `<defs>
    <radialGradient id="${u}fondo" cx=".5" cy=".38" r=".8"><stop offset="0" stop-color="#1B4A72"/><stop offset=".6" stop-color="#0E2A44"/><stop offset="1" stop-color="#081726"/></radialGradient>
    <linearGradient id="${u}brillo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <filter id="${u}glow" filterUnits="userSpaceOnUse" x="0" y="0" width="108" height="108"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="${u}halo"><stop offset="0" stop-color="${col}" stop-opacity=".22"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="108" height="108" fill="url(#${u}fondo)"/>
  <circle cx="${C}" cy="${C}" r="23" fill="url(#${u}halo)"/>
  ${segs}
  ${pez({ cx: C, cy: C + 1, L: 42, ang: -14 })}`
}

// ─────────────────────────────────────────────────────────────
// 4. Luna: el dorado salta frente a la luna, que brilla con el pique
// ─────────────────────────────────────────────────────────────
export function luna(n) {
  const u = `l${++UID}`
  const t = (n - 1) / 4
  const R = lerp(22, 27, t)
  const lunaC = n === 1 ? '#8C98A6' : n === 2 ? '#C9D3DC' : n === 3 ? '#EEF2F5' : n === 4 ? '#FFF1C9' : '#FFE08A'
  const estrellas = [[14, 18], [24, 34], [90, 16], [96, 40], [80, 10], [18, 52], [40, 12]].slice(0, 2 + n)
    .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${(i % 3 === 0 ? 1.1 : .7)}" fill="#fff" opacity="${.5 + t * .5}"/>`).join('')
  const destellos = n === 5 ? `<g fill="#FFF3C4"><path d="M86 26l1.2 3.4 3.4 1.2-3.4 1.2-1.2 3.4-1.2-3.4-3.4-1.2 3.4-1.2z"/><path d="M22 42l.9 2.5 2.5.9-2.5.9-.9 2.5-.9-2.5-2.5-.9 2.5-.9z"/></g>` : ''
  return `<defs>
    <linearGradient id="${u}cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1230"/><stop offset=".7" stop-color="${mezcla('#1B2B5E', '#3B2A6E', t)}"/><stop offset="1" stop-color="#0B1928"/></linearGradient>
    <radialGradient id="${u}halo"><stop offset=".55" stop-color="${lunaC}" stop-opacity="${lerp(.05, .45, t)}"/><stop offset="1" stop-color="${lunaC}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}luna" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="${lunaC}"/></radialGradient>
    <filter id="${u}sil" color-interpolation-filters="sRGB"><feFlood flood-color="#0A1226"/><feComposite in2="SourceAlpha" operator="in"/></filter>
  </defs>
  <rect width="108" height="108" fill="url(#${u}cielo)"/>
  ${estrellas}${destellos}
  <circle cx="54" cy="48" r="${R * 1.7}" fill="url(#${u}halo)"/>
  <circle cx="54" cy="48" r="${R}" fill="url(#${u}luna)"/>
  <g fill="#000" opacity=".07"><circle cx="46" cy="40" r="4.5"/><circle cx="62" cy="56" r="3.2"/><circle cx="60" cy="38" r="2.2"/></g>
  ${n === 1 ? `<g fill="#2B3644" opacity=".85"><ellipse cx="40" cy="58" rx="30" ry="8"/><ellipse cx="72" cy="36" rx="26" ry="7"/></g>` : ''}
  <path d="M0 80Q27 76 54 80T108 80V108H0Z" fill="#0B1E33"/>
  <g fill="${lunaC}" opacity="${lerp(.2, .6, t)}"><rect x="46" y="84" width="16" height="1.4" rx=".7"/><rect x="49" y="89" width="10" height="1.2" rx=".6"/><rect x="51" y="94" width="6" height="1" rx=".5"/></g>
  ${pez({ cx: 52, cy: lerp(64, 52, t), L: 60, ang: lerp(-10, -26, t), filtro: `${u}sil` })}
  <ellipse cx="${lerp(30, 26, t)}" cy="80" rx="${lerp(5, 10, t)}" ry="1.6" fill="none" stroke="#9FB8D6" stroke-opacity=".6" stroke-width="1"/>`
}

export const CONCEPTOS = { salto, corcho, medidor, luna }
export const svg = inner => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108" width="108" height="108">${inner}</svg>`
