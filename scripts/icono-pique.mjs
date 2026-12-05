/**
 * Ícono de Pique: un medidor de pique con un pez.
 *
 * El ícono cambia según el pique del momento (5 niveles, los mismos de la
 * pantalla de inicio) más una versión "marca" para la tienda y para cuando no
 * hay pronóstico. Todo se dibuja en una grilla de 108×108 (la del ícono
 * adaptable de Android): lo importante queda dentro del círculo seguro de
 * radio 33 alrededor del centro.
 *
 * Exporta `svgIcono({ variante, nivel, capa })`:
 *   capa 'completo' → fondo + dibujo (ícono de la tienda, íconos viejos)
 *   capa 'frente'   → solo el dibujo, fondo transparente (ícono adaptable)
 *   capa 'mono'     → dibujo en un solo color (íconos temáticos de Android 13+)
 */

export const NIVELES = [
  { id: 'nivel1', nombre: 'Difíciles',  color: '#F87171', fraccion: 0.2 },
  { id: 'nivel2', nombre: 'Regulares',  color: '#FBBF24', fraccion: 0.4 },
  { id: 'nivel3', nombre: 'Buenas',     color: '#86EFAC', fraccion: 0.6 },
  { id: 'nivel4', nombre: 'Muy buenas', color: '#4ADE80', fraccion: 0.8 },
  { id: 'nivel5', nombre: 'Excelentes', color: '#00D1BD', fraccion: 1.0 },
]
export const MARCA = { id: 'marca', nombre: 'Marca', color: '#00D1BD', fraccion: 0.78 }

export const VARIANTES = {
  medidor:    'Medidor',
  aguja:      'Pez aguja',
  segmentos:  'Segmentos',
  anillo:     'Anillo',
  detallado:  'Medidor detallado',
}

const FONDO_A = '#123A5E'
const FONDO_B = '#0B1928'
const PISTA   = '#1E3D5C'
const PEZ     = '#F5B82E'
const C = 54

const rad = g => (g * Math.PI) / 180
/** Punto en el círculo; 0° = arriba, sentido horario */
const pt = (r, g) => [C + r * Math.sin(rad(g)), C - r * Math.cos(rad(g))]
const f = n => n.toFixed(2)

function arco(r, g0, g1) {
  const [x0, y0] = pt(r, g0)
  const [x1, y1] = pt(r, g1)
  const grande = g1 - g0 > 180 ? 1 : 0
  return `M${f(x0)} ${f(y0)}A${r} ${r} 0 ${grande} 1 ${f(x1)} ${f(y1)}`
}

/** Pez mirando a la izquierda, centrado en (0,0), largo ≈ 34 */
function pez(color, ojo, escala = 1, extra = '') {
  return `<g transform="${extra} scale(${escala})">
    <path d="M-15 0C-10-8.5 4-9.5 11 0 4 9.5-10 8.5-15 0Z" fill="${color}"/>
    <path d="M9 0 19-7.5 17 0 19 7.5Z" fill="${color}"/>
    <path d="M-2-6.5C1-11 5-11 7-8" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="-9" cy="-1.6" r="1.9" fill="${ojo}"/>
  </g>`
}

/** Pez con más detalle: degradé, aletas, opérculo y escamas insinuadas */
function pezDetallado(mono, escala, extra) {
  const cuerpo = mono ? '#fff' : 'url(#pez-g)'
  const linea  = mono ? 'rgba(0,0,0,0)' : '#B97A12'
  const aleta  = mono ? '#fff' : '#E9A21F'
  return `<g transform="${extra} scale(${escala})">
    <path d="M-3-7.2C0-12.5 6-12.5 8.5-8.2Z" fill="${aleta}"/>
    <path d="M9 0 20-8.5 17.5 0 20 8.5Z" fill="${aleta}"/>
    <path d="M-1 6.8 3 11.2 5.5 6.6Z" fill="${aleta}"/>
    <path d="M-16 0C-11-9.2 4-10.2 11.5 0 4 10.2-11 9.2-16 0Z" fill="${cuerpo}"/>
    <path d="M-8.5-6C-6.5-2-6.5 2-8.5 6" fill="none" stroke="${linea}" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M-5 1.5 1 3.2" fill="none" stroke="${linea}" stroke-width="1" stroke-linecap="round"/>
    <path d="M-2-2.2q1.6 1.6 3.2 0M2-2.2q1.6 1.6 3.2 0M0 0.8q1.6 1.6 3.2 0M4 0.8q1.6 1.6 3.2 0" fill="none" stroke="${linea}" stroke-width=".7" opacity=".7"/>
    <circle cx="-11" cy="-1.8" r="2.1" fill="${mono ? 'transparent' : FONDO_B}"/>
    <circle cx="-11.6" cy="-2.4" r=".7" fill="${mono ? 'transparent' : '#fff'}"/>
  </g>`
}

/**
 * @param {{ variante: keyof typeof VARIANTES, nivel: typeof NIVELES[number] | typeof MARCA, capa?: 'completo'|'frente'|'mono' }} o
 */
export function svgIcono({ variante, nivel, capa = 'completo' }) {
  const mono = capa === 'mono'
  const col  = mono ? '#fff' : nivel.color
  const pista = mono ? 'rgba(255,255,255,.35)' : PISTA
  const pezC = mono ? '#fff' : PEZ
  const ojo  = mono ? 'transparent' : FONDO_B
  const fr   = nivel.fraccion
  let dibujo = ''

  if (variante === 'medidor') {
    // Arco de 240° abierto abajo; el relleno crece con el pique
    const g0 = -120, g1 = 120, r = 27
    dibujo = `<path d="${arco(r, g0, g1)}" fill="none" stroke="${pista}" stroke-width="8" stroke-linecap="round"/>
      <path d="${arco(r, g0, g0 + (g1 - g0) * fr)}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round"/>
      ${pez(pezC, ojo, 1.05, `translate(${C + 1} ${C + 3})`)}`
  }

  if (variante === 'detallado') {
    // Medidor con marcas de escala, punto en la punta y el pez sobre una ola
    const g0 = -120, g1 = 120, r = 26
    const fin = g0 + (g1 - g0) * fr
    const marcas = Array.from({ length: 9 }, (_, i) => {
      const g = g0 + ((g1 - g0) * i) / 8
      const [x0, y0] = pt(33.5, g), [x1, y1] = pt(i % 2 ? 31.5 : 30.5, g)
      return `<path d="M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}" stroke="${mono ? 'rgba(255,255,255,.5)' : '#3E6A8F'}" stroke-width="${i % 2 ? 1.2 : 1.8}" stroke-linecap="round"/>`
    }).join('')
    const [px, py] = pt(r, fin)
    dibujo = `${mono ? '' : `<defs><linearGradient id="pez-g" x1="0" y1="-1" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#FFD166"/><stop offset=".55" stop-color="#F5B82E"/><stop offset="1" stop-color="#FCE7B0"/></linearGradient></defs>`}
      ${marcas}
      <path d="${arco(r, g0, g1)}" fill="none" stroke="${pista}" stroke-width="7" stroke-linecap="round"/>
      <path d="${arco(r, g0, fin)}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="${f(px)}" cy="${f(py)}" r="5" fill="${mono ? '#fff' : FONDO_B}" stroke="${col}" stroke-width="2.4"/>
      <path d="M38 67c3.5-2.6 7-2.6 10.5 0s7 2.6 10.5 0 7-2.6 10.5 0" fill="none" stroke="${mono ? 'rgba(255,255,255,.6)' : '#00D1BD'}" stroke-opacity="${mono ? 1 : 0.6}" stroke-width="2.6" stroke-linecap="round"/>
      ${pezDetallado(mono, 0.98, `translate(${C + 1} ${C + 1})`)}`
  }

  if (variante === 'aguja') {
    // Escala fija de colores y el pez hace de aguja apuntando al nivel
    const g0 = -120, g1 = 120, r = 28, n = NIVELES.length, gap = 5
    const paso = (g1 - g0) / n
    dibujo = NIVELES.map((nv, i) => {
      const a = g0 + i * paso + (i ? gap / 2 : 0), b = g0 + (i + 1) * paso - (i < n - 1 ? gap / 2 : 0)
      return `<path d="${arco(r, a, b)}" fill="none" stroke="${mono ? 'rgba(255,255,255,.55)' : nv.color}" stroke-width="6" stroke-linecap="${i === 0 || i === n - 1 ? 'round' : 'butt'}" opacity="${mono ? 1 : 0.9}"/>`
    }).join('')
    const ang = g0 + (g1 - g0) * (fr - 0.1)   // centro del tramo del nivel
    // El pez mira a la izquierda (= −90°). Lo giramos alrededor del centro para
    // que la cabeza apunte al nivel, y lo espejamos del lado derecho para que
    // no quede panza arriba.
    const espejo = ang > 0 ? ' scale(1 -1)' : ''
    dibujo += `<g transform="rotate(${f(ang + 90)} ${C} ${C})">${pez(pezC, ojo, 0.9, `translate(${C - 7} ${C})${espejo}`)}</g>
      <circle cx="${C}" cy="${C}" r="3.2" fill="${pezC}"/>`
  }

  if (variante === 'segmentos') {
    const g0 = -125, g1 = 125, r = 27, n = 5, gap = 9
    const paso = (g1 - g0) / n
    const encendidos = Math.round(fr * n)
    for (let i = 0; i < n; i++) {
      const a = g0 + i * paso + gap / 2, b = g0 + (i + 1) * paso - gap / 2
      dibujo += `<path d="${arco(r, a, b)}" fill="none" stroke="${i < encendidos ? col : pista}" stroke-width="8" stroke-linecap="round"/>`
    }
    dibujo += pez(pezC, ojo, 0.95, `translate(${C + 1} ${C + 3})`)
  }

  if (variante === 'anillo') {
    // Anillo completo que se llena desde arriba, con una ola dentro
    const r = 28
    dibujo = `<circle cx="${C}" cy="${C}" r="${r}" fill="none" stroke="${pista}" stroke-width="7"/>
      <path d="${fr >= 1 ? `M${C} ${C - r}a${r} ${r} 0 1 1 -0.01 0` : arco(r, 0, 360 * fr)}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round"/>
      <path d="M36 66c4-3 8-3 12 0s8 3 12 0 8-3 12 0" fill="none" stroke="${mono ? 'rgba(255,255,255,.6)' : '#00D1BD'}" stroke-opacity="${mono ? 1 : 0.55}" stroke-width="3" stroke-linecap="round"/>
      ${pez(pezC, ojo, 0.85, `translate(${C + 1} ${C - 2})`)}`
  }

  const fondo = capa === 'completo'
    ? `<defs><linearGradient id="fondo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${FONDO_A}"/><stop offset="1" stop-color="${FONDO_B}"/></linearGradient></defs><rect width="108" height="108" fill="url(#fondo)"/>`
    : ''
  // En 'completo' el dibujo se agranda un poco: no hay máscara que recorte
  const zoom = capa === 'completo' ? `transform="translate(54 54) scale(1.18) translate(-54 -54)"` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108" width="108" height="108">${fondo}<g ${zoom}>${dibujo}</g></svg>`
}

/** SVG del fondo del ícono adaptable (degradé navy) */
export function svgFondo() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108" width="108" height="108"><defs><linearGradient id="fondo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${FONDO_A}"/><stop offset="1" stop-color="${FONDO_B}"/></linearGradient></defs><rect width="108" height="108" fill="url(#fondo)"/></svg>`
}
