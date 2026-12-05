/**
 * Genera los íconos de Android de Pique a partir de scripts/icono-pique.mjs.
 *
 *   node scripts/generar-iconos.mjs
 *
 * Por cada estilo (corcho, salto, luna, plomada) y nivel de pique (1 a 5):
 *   mipmap-xxxhdpi/ic_<estilo>_<n>.webp       ícono para Android 7 (192 px)
 *   mipmap-xxxhdpi/ic_<estilo>_<n>_fg.webp    capa del ícono adaptable (432 px)
 *   mipmap-xxxhdpi/ic_<estilo>_<n>_mono.png   capa de un solo color (Android 13+)
 *   mipmap-anydpi-v26/ic_<estilo>_<n>.xml     ícono adaptable
 *   public/iconos/<estilo>-<n>.webp           vista previa para Ajustes
 * Además ic_launcher (estilo por defecto, nivel 4) y assets/play/icono-512.png.
 *
 * Solo se genera la densidad más alta: Android la achica para las demás, y así
 * los 20 íconos no agrandan la app.
 */

import sharp from 'sharp'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { icono, ESTILOS, ESTILO_DEFECTO } from './icono-pique.mjs'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const RES  = path.join(ROOT, 'android/app/src/main/res')
const XXX  = path.join(RES, 'mipmap-xxxhdpi')
const V26  = path.join(RES, 'mipmap-anydpi-v26')
const PREV = path.join(ROOT, 'public/iconos')

const render = (svg, size) => sharp(Buffer.from(svg), { density: Math.ceil(72 * size / 108) + 1 }).resize(size, size)

const redondeado = svg => svg
  .replace('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108" width="108" height="108">',
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108" width="108" height="108"><clipPath id="borde"><rect width="108" height="108" rx="24"/></clipPath><g clip-path="url(#borde)">')
  .replace(/<\/svg>$/, '</g></svg>')

const adaptable = nombre => `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/${nombre}_fg"/>
    <monochrome android:drawable="@mipmap/${nombre}_mono"/>
</adaptive-icon>
`

async function uno(estilo, n, nombre) {
  const color = icono(estilo, n, 'color')
  await render(redondeado(color), 192).webp({ quality: 90, alphaQuality: 100 }).toFile(path.join(XXX, `${nombre}.webp`))
  await render(color, 432).webp({ quality: 90 }).toFile(path.join(XXX, `${nombre}_fg.webp`))
  await render(icono(estilo, n, 'mono'), 432).png({ compressionLevel: 9 }).toFile(path.join(XXX, `${nombre}_mono.png`))
  fs.writeFileSync(path.join(V26, `${nombre}.xml`), adaptable(nombre))
}

async function main() {
  // Limpiar los íconos anteriores (todas las densidades)
  for (const dir of fs.readdirSync(RES).filter(d => d.startsWith('mipmap'))) {
    for (const f of fs.readdirSync(path.join(RES, dir))) {
      if (/^ic_(launcher|pique|corcho|salto|luna|plomada)/.test(f)) fs.rmSync(path.join(RES, dir, f))
    }
  }
  fs.mkdirSync(PREV, { recursive: true })

  for (const estilo of Object.keys(ESTILOS)) {
    for (let n = 1; n <= 5; n++) {
      await uno(estilo, n, `ic_${estilo}_${n}`)
      await render(icono(estilo, n), 144).webp({ quality: 88 }).toFile(path.join(PREV, `${estilo}-${n}.webp`))
    }
    console.log(`  ✓ ${ESTILOS[estilo].nombre}`)
  }
  await uno(ESTILO_DEFECTO, 4, 'ic_launcher')

  const play = path.join(ROOT, 'assets/play')
  fs.mkdirSync(play, { recursive: true })
  await render(icono(ESTILO_DEFECTO, 4), 512).flatten({ background: '#0B1928' }).png().toFile(path.join(play, 'icono-512.png'))
  console.log('  ✓ ic_launcher y assets/play/icono-512.png')
}

main().catch(err => { console.error(err); process.exit(1) })
