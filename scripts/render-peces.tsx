/**
 * Exporta las láminas de peces de la app como SVG sueltos, para usarlas en el ícono.
 *   npx tsx scripts/render-peces.tsx dorado
 */
import * as React from 'react'
import fs from 'fs'
;(globalThis as unknown as { React: typeof React }).React = React
const { renderToStaticMarkup } = await import('react-dom/server')
const { PezSVG } = await import('../src/components/pez/PezSVG.tsx')
const { ESPECS } = await import('../src/components/pez/especs.ts')
const out: Record<string, string> = {}
for (const id of process.argv.slice(2)) out[id] = renderToStaticMarkup(React.createElement(PezSVG, { e: ESPECS[id], id: 'p' + id }))
fs.writeFileSync(new URL('./assets/peces-icono.json', import.meta.url), JSON.stringify(out))
console.log(Object.keys(out), out[process.argv[2]].length)
