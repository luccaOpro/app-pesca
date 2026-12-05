/**
 * Íconos de Pique: 4 estilos que cambian con el pique (niveles 1 a 5).
 *
 *   salto    el dorado salta más alto y el cielo se dora
 *   corcho   el flotador se hunde
 *   luna     la luna brilla más detrás del dorado
 *   plomada  bajo el agua, más peces se acercan a la carnada
 *
 * Grilla 108×108 (ícono adaptable de Android): lo importante queda dentro del
 * círculo de radio 33 alrededor del centro. Los peces son las láminas de la
 * app, exportadas a scripts/assets/peces-icono.json con
 *   npx tsx scripts/render-peces.tsx dorado pejerrey
 *
 * icono(estilo, nivel, capa): capa 'color' (escena completa) o 'mono'
 * (siluetas blancas para los íconos de un color de Android 13+).
 */
import fs from 'fs'

const PECES = JSON.parse(fs.readFileSync(new URL('./assets/peces-icono.json', import.meta.url)))
let UID = 0

/** Inserta el dorado (u otro) centrado en (cx,cy), largo L, ángulo en grados, mirando a la derecha */
export function pez({ id = 'dorado', cx, cy, L, ang = 0, filtro = '', opacidad = 1, clip = '', espejo = false }) {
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
  return `<g ${clip ? `clip-path="url(#${clip})"` : ''} opacity="${opacidad}"><g transform="translate(${cx} ${cy}) rotate(${ang}) scale(${espejo ? 1 : -1} 1)" ${filtro ? `filter="url(#${filtro})"` : ''}>${s}</g></g>`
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
// 3. Luna: el dorado salta frente a la luna, que brilla con el pique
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


// ─────────────────────────────────────────────────────────────
// 4. Plomada: bajo el agua, con la profundidad. Cuanto mejor el
//    pique, más peces se acercan a la carnada (y uno la muerde).
// ─────────────────────────────────────────────────────────────
export function plomada(n) {
  const u = `p${++UID}`
  const t = (n - 1) / 4
  const lx = 60                                  // línea madre
  const rayos = [[30, 10], [52, 14], [74, 9]].map(([x, w], i) =>
    `<path d="M${x} 0L${x + w} 0L${x + w * 2.6 - 18} 108L${x - 22} 108Z" fill="#BFF3EC" opacity="${(lerp(.03, .13, t) * (i === 1 ? 1.3 : 1)).toFixed(3)}"/>`).join('')
  const marcas = Array.from({ length: 7 }, (_, i) => {
    const y = 22 + i * 11
    return `<path d="M10 ${y}H${i % 2 ? 15 : 19}" stroke="#9FD8E0" stroke-opacity="${(.5 - i * .05).toFixed(2)}" stroke-width="1.3" stroke-linecap="round"/>`
  }).join('')
  // Peces según el nivel: [especie, cx, cy, largo, ángulo, opacidad]
  const peces = [
    [],
    [['pejerrey', 30, 74, 28, 4, .45]],
    [['pejerrey', 28, 76, 30, 0, .55], ['dorado', 34, 34, 34, 12, .6]],
    [['pejerrey', 26, 78, 30, -4, .6], ['dorado', 40, 50, 44, 6, .9]],
    [['pejerrey', 24, 80, 28, -6, .6], ['pejerrey', 88, 30, 22, 180, .45], ['dorado', 47, 50, 52, -4, 1]],
  ][n - 1]
  const burbujas = n >= 4 ? [[74, 46, 1.7], [77, 39, 1.3], [73, 33, 1], [79, 28, 1.2]].slice(0, n === 5 ? 4 : 2)
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#E6FFFB" stroke-opacity=".85" stroke-width=".7"/>`).join('') : ''
  const S = 1.3   // escala de la plomada
  return `<defs>
    <linearGradient id="${u}agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mezcla('#1F6E86', '#2BA3A8', t)}"/><stop offset=".5" stop-color="#0E4462"/><stop offset="1" stop-color="#06192A"/></linearGradient>
    <radialGradient id="${u}plomo" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#F4F7F9"/><stop offset=".45" stop-color="#94A0AC"/><stop offset="1" stop-color="#36404B"/></radialGradient>
    <linearGradient id="${u}fondo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B3424"/><stop offset="1" stop-color="#1A160F"/></linearGradient>
  </defs>
  <rect width="108" height="108" fill="url(#${u}agua)"/>
  ${rayos}
  <path d="M0 6Q13 3 27 6T54 6T81 6T108 6V0H0Z" fill="#CFF7F1" opacity=".35"/>
  ${marcas}
  <path d="M0 92Q20 87 40 91T80 89T108 91V108H0Z" fill="url(#${u}fondo)"/>
  <g fill="#5A513C" opacity=".8"><ellipse cx="30" cy="94" rx="3" ry="1.4"/><ellipse cx="86" cy="95" rx="2.4" ry="1.1"/></g>
  ${peces.map(([id, cx, cy, L, ang, op]) => pez({ id, cx, cy, L, ang: ang === 180 ? 0 : ang, opacidad: op, espejo: ang === 180 })).join('')}
  <path d="M${lx} -2V${62}" stroke="#E8F4F2" stroke-opacity=".85" stroke-width=".8"/>
  <path d="M${lx} 38Q${lx + 7} 39 ${lx + 10} 44" stroke="#E8F4F2" stroke-opacity=".8" stroke-width=".7" fill="none"/>
  <path d="M${lx + 10} 44v6.5a3.4 3.4 0 0 1-6.8 0" fill="none" stroke="#D3DBE1" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M${lx + 8} 45.5c3.4 1.4 3.8 4.8 1.4 7.2-1.8 1.8-.2 3.8 1.6 4.8" fill="none" stroke="#E0544E" stroke-width="2.8" stroke-linecap="round"/>
  <g transform="translate(${lx} 62) scale(${S}) translate(${-lx} -62)">
    <circle cx="${lx}" cy="63" r="1.5" fill="none" stroke="#D3DBE1" stroke-width=".9"/>
    <path d="M${lx} 64.6C${lx + 4.5} 64.6 ${lx + 6.5} 71.5 ${lx + 6.5} 75.5 ${lx + 6.5} 80.5 ${lx + 3.5} 83 ${lx} 83 ${lx - 3.5} 83 ${lx - 6.5} 80.5 ${lx - 6.5} 75.5 ${lx - 6.5} 71.5 ${lx - 4.5} 64.6 ${lx} 64.6Z" fill="url(#${u}plomo)"/>
    <ellipse cx="${lx - 2.6}" cy="71.5" rx="1.2" ry="3.4" fill="#fff" opacity=".6"/>
  </g>
  ${burbujas}`
}

// ─────────────────────────────────────────────────────────────
// Capas de un solo color (Android 13+ las tiñe con el tema)
// ─────────────────────────────────────────────────────────────
const BLANCO = u => `<filter id="${u}" color-interpolation-filters="sRGB"><feFlood flood-color="#fff"/><feComposite in2="SourceAlpha" operator="in"/></filter>`
const NEGRO = u => `<filter id="${u}" color-interpolation-filters="sRGB"><feFlood flood-color="#000"/><feComposite in2="SourceAlpha" operator="in"/></filter>`

function saltoMono(n) {
  const u = `ms${++UID}`, t = (n - 1) / 4
  const cx = 52, cy = lerp(76, 50, t), ang = lerp(-10, -32, t), L = 76, hor = 70
  return `<defs>${BLANCO(u + 'b')}<clipPath id="${u}c"><rect width="108" height="${hor - 2}"/></clipPath></defs>
    ${n >= 2 ? `<circle cx="78" cy="${lerp(60, 40, t)}" r="${lerp(7, 13, t)}" fill="#fff" opacity=".45"/>` : ''}
    ${pez({ cx, cy, L, ang, filtro: u + 'b', clip: u + 'c' })}
    <path d="M18 ${hor}H90" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`
}
function corchoMono(n) {
  const t = (n - 1) / 4, hunde = lerp(0, 17, t), incl = lerp(0, 22, t), cx = 54, base = 64
  const u = `mc${++UID}`
  const anillos = Array.from({ length: n - 1 }, (_, i) =>
    `<ellipse cx="${cx}" cy="${base + 1}" rx="${10 + i * 7}" ry="${(10 + i * 7) * .32}" fill="none" stroke="#fff" stroke-opacity="${(1 - i * .25).toFixed(2)}" stroke-width="2"/>`).join('')
  return `<defs><clipPath id="${u}"><rect width="108" height="${base + 1}"/></clipPath></defs>${anillos}
    <g clip-path="url(#${u})"><g transform="translate(${cx} ${base + hunde}) rotate(${incl})">
      <rect x="-1.4" y="-44" width="2.8" height="14" rx="1.4" fill="#fff"/>
      <path d="M0-32C7-32 10-22 10-14 10-4 5 4 0 8-5 4-10-4-10-14-10-22-7-32 0-32Z" fill="#fff"/>
    </g></g>`
}
function lunaMono(n) {
  const u = `ml${++UID}`, t = (n - 1) / 4, R = lerp(22, 27, t)
  return `<defs>${NEGRO(u + 'n')}<mask id="${u}m"><circle cx="54" cy="48" r="${R}" fill="#fff"/>${pez({ cx: 52, cy: lerp(64, 52, t), L: 60, ang: lerp(-10, -26, t), filtro: u + 'n' })}</mask></defs>
    <rect width="108" height="108" fill="#fff" mask="url(#${u}m)" opacity="${lerp(.55, 1, t)}"/>
    <path d="M24 80Q39 77 54 80T84 80" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`
}
function plomadaMono(n) {
  const u = `mp${++UID}`, lx = 60
  const peces = [[], [[30, 74, 28, 4]], [[28, 76, 30, 0], [34, 34, 34, 12]], [[26, 78, 30, -4], [40, 50, 44, 6]], [[24, 80, 28, -6], [47, 50, 52, -4]]][n - 1]
  return `<defs>${BLANCO(u)}</defs>
    ${peces.map(([cx, cy, L, ang], i) => pez({ id: i === 0 ? 'pejerrey' : 'dorado', cx, cy, L, ang, filtro: u, opacidad: i === 0 ? .6 : 1 })).join('')}
    <path d="M${lx} 14V62" stroke="#fff" stroke-width="1.6"/>
    <path d="M${lx + 10} 44v6.5a3.4 3.4 0 0 1-6.8 0" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M${lx} 38Q${lx + 7} 39 ${lx + 10} 44" stroke="#fff" stroke-width="1.3" fill="none"/>
    <g transform="translate(${lx} 62) scale(1.3) translate(${-lx} -62)"><path d="M${lx} 64.6C${lx + 4.5} 64.6 ${lx + 6.5} 71.5 ${lx + 6.5} 75.5 ${lx + 6.5} 80.5 ${lx + 3.5} 83 ${lx} 83 ${lx - 3.5} 83 ${lx - 6.5} 80.5 ${lx - 6.5} 75.5 ${lx - 6.5} 71.5 ${lx - 4.5} 64.6 ${lx} 64.6Z" fill="#fff"/></g>`
}

export const ESTILOS = {
  corcho:  { nombre: 'Corcho',           color: corcho,  mono: corchoMono },
  salto:   { nombre: 'Salto del dorado', color: salto,   mono: saltoMono },
  luna:    { nombre: 'Luna',             color: luna,    mono: lunaMono },
  plomada: { nombre: 'Plomada',          color: plomada, mono: plomadaMono },
}
export const ESTILO_DEFECTO = 'corcho'

/** SVG completo del ícono */
export function icono(estilo, nivel, capa = 'color') {
  const e = ESTILOS[estilo]
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108" width="108" height="108">${capa === 'mono' ? e.mono(nivel) : e.color(nivel)}</svg>`
}
