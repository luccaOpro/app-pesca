/**
 * Genera los íconos de Android de Pique a partir de scripts/icono-pique.mjs.
 *
 *   node scripts/generar-iconos.mjs [variante]
 *
 * variante: medidor (por defecto) · aguja · segmentos · anillo
 *
 * Por cada estado (marca + 5 niveles de pique) crea:
 *   mipmap-<densidad>/ic_pique_<estado>.png             ícono viejo (Android 7)
 *   mipmap-<densidad>/ic_pique_<estado>_round.png       ícono redondo viejo
 *   mipmap-<densidad>/ic_pique_<estado>_foreground.png  capa delantera adaptable
 *   mipmap-<densidad>/ic_pique_<estado>_monochrome.png  capa para íconos temáticos
 *   mipmap-anydpi-v26/ic_pique_<estado>.xml             ícono adaptable
 * Además ic_launcher* (= marca) y assets/play/icono-512.png para la tienda.
 */

import sharp from 'sharp'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { svgIcono, NIVELES, MARCA, VARIANTES } from './icono-pique.mjs'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const RES  = path.join(ROOT, 'android/app/src/main/res')
const variante = process.argv[2] ?? 'medidor'
if (!(variante in VARIANTES)) {
  console.error(`Variante desconocida: ${variante}. Opciones: ${Object.keys(VARIANTES).join(', ')}`)
  process.exit(1)
}

const DENSIDADES = [
  { dir: 'mipmap-mdpi',    legacy: 48,  capa: 108 },
  { dir: 'mipmap-hdpi',    legacy: 72,  capa: 162 },
  { dir: 'mipmap-xhdpi',   legacy: 96,  capa: 216 },
  { dir: 'mipmap-xxhdpi',  legacy: 144, capa: 324 },
  { dir: 'mipmap-xxxhdpi', legacy: 192, capa: 432 },
]

const png = (svg, size) => sharp(Buffer.from(svg), { density: 72 * size / 108 * 4 }).resize(size, size).png()

function recortar(svg, forma) {
  const clip = forma === 'redondo'
    ? '<clipPath id="k"><circle cx="54" cy="54" r="54"/></clipPath>'
    : '<clipPath id="k"><rect width="108" height="108" rx="22"/></clipPath>'
  const interior = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108" width="108" height="108">${clip}<g clip-path="url(#k)">${interior}</g></svg>`
}

const adaptable = nombre => `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_pique_fondo"/>
    <foreground android:drawable="@mipmap/${nombre}_foreground"/>
    <monochrome android:drawable="@mipmap/${nombre}_monochrome"/>
</adaptive-icon>
`

async function estado(nivel, nombre) {
  const completo = svgIcono({ variante, nivel, capa: 'completo' })
  const frente   = svgIcono({ variante, nivel, capa: 'frente' })
  const mono     = svgIcono({ variante, nivel, capa: 'mono' })
  for (const d of DENSIDADES) {
    const dir = path.join(RES, d.dir)
    await png(recortar(completo, 'cuadrado'), d.legacy).toFile(path.join(dir, `${nombre}.png`))
    await png(recortar(completo, 'redondo'), d.legacy).toFile(path.join(dir, `${nombre}_round.png`))
    await png(frente, d.capa).toFile(path.join(dir, `${nombre}_foreground.png`))
    await png(mono, d.capa).toFile(path.join(dir, `${nombre}_monochrome.png`))
  }
  const v26 = path.join(RES, 'mipmap-anydpi-v26')
  fs.writeFileSync(path.join(v26, `${nombre}.xml`), adaptable(nombre))
  fs.writeFileSync(path.join(v26, `${nombre}_round.xml`), adaptable(nombre))
  console.log(`  ✓ ${nombre}`)
}

async function main() {
  console.log(`Generando íconos de Pique (variante: ${variante})`)
  // Fondo del ícono adaptable: degradé navy como vector
  fs.writeFileSync(path.join(RES, 'drawable/ic_pique_fondo.xml'), `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt"
    android:width="108dp" android:height="108dp"
    android:viewportWidth="108" android:viewportHeight="108">
    <path android:pathData="M0,0h108v108h-108z">
        <aapt:attr name="android:fillColor">
            <gradient android:type="linear" android:startX="54" android:startY="0" android:endX="54" android:endY="108"
                android:startColor="#FF123A5E" android:endColor="#FF0B1928"/>
        </aapt:attr>
    </path>
</vector>
`)
  await estado(MARCA, 'ic_launcher')
  await estado(MARCA, 'ic_pique_marca')
  for (const n of NIVELES) await estado(n, `ic_pique_${n.id}`)

  // Ícono de la tienda (512×512, sin transparencia; Google aplica el redondeo)
  const play = path.join(ROOT, 'assets/play')
  fs.mkdirSync(play, { recursive: true })
  await png(svgIcono({ variante, nivel: MARCA, capa: 'completo' }), 512).flatten({ background: '#0B1928' })
    .toFile(path.join(play, 'icono-512.png'))
  console.log('  ✓ assets/play/icono-512.png')
}

main().catch(err => { console.error(err); process.exit(1) })
