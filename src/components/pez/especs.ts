import type { EspecPez } from './tipos'

/**
 * Láminas de cada especie. Los rasgos elegidos son los que usa un pescador
 * para reconocerla de un vistazo (aletas, boca, barbillas, marcas).
 */
export const ESPECS: Record<string, EspecPez> = {
  // Dorado: robusto, dorado con hileras de puntitos oscuros, mandíbula
  // poderosa, cola roja con franja negra central.
  dorado: {
    largo: 270, alto: 84, pico: 0.38, hocico: 0.3, pedunculo: 0.34, lomo: 0.5,
    cola: 'horquilla', colaLargo: 88, colaAlto: 52,
    dorsales: [{ desde: 0.42, hasta: 0.54, alto: 40, forma: 'triangular' }],
    adiposa: { t: 0.8, largo: 0.06, alto: 7 },
    anal: { desde: 0.66, hasta: 0.84, alto: 24, forma: 'triangular' },
    pelvica: { t: 0.44, largo: 26 },
    pectoral: { largo: 34, ancho: 16, angulo: 28 },
    boca: 'terminal', bocaLargo: 0.13, ojo: 7.5, opérculo: 0.22,
    colores: { lomo: '#6E5A1C', flanco: '#E4B53C', vientre: '#F8E9B6', aletas: '#E9772D', cola: '#E5652A', iris: '#F3D27A' },
    escamas: { opacidad: 0.45, tam: 8 },
    marcas: [{ tipo: 'lineas', n: 10, f0: 0.1, f1: 0.82, t0: 0.24, t1: 1, color: '#3A2808', opacidad: 0.6, punteada: true, grosor: 1.6 }],
    colaBanda: '#16110A',
    extras: ['colmillos'],
  },

  // Surubí pintado: cabeza larga y aplanada, barbillas muy largas,
  // gris con bandas blancas finas y manchas negras.
  surubi: {
    largo: 320, alto: 58, pico: 0.3, hocico: 0.6, pedunculo: 0.36, lomo: 0.44, curvaCabeza: 0.7,
    cola: 'horquilla', colaLargo: 70, colaAlto: 40,
    dorsales: [{ desde: 0.32, hasta: 0.42, alto: 34, forma: 'triangular', espina: true }],
    adiposa: { t: 0.7, largo: 0.12, alto: 9 },
    anal: { desde: 0.72, hasta: 0.82, alto: 20, forma: 'triangular' },
    pelvica: { t: 0.5, largo: 22 },
    pectoral: { largo: 30, ancho: 12, angulo: 26 },
    boca: 'terminal', bocaLargo: 0.12, ojo: 4, ojoT: 0.1, ojoF: 0.24, opérculo: 0.24, puntaF: 0.5,
    barbas: { pares: 3, largo: 120 },
    colores: { lomo: '#384049', flanco: '#7E8892', vientre: '#F1F3F4', aletas: '#6B737B', iris: '#C9B98A' },
    marcas: [
      { tipo: 'barras', n: 11, t0: 0.18, t1: 0.98, f0: 0, f1: 0.66, ancho: 2.4, color: '#F4F3EE', opacidad: 0.6, inclinacion: 0.6, difusa: true },
      { tipo: 'puntos', n: 70, t0: 0.12, t1: 0.99, f0: 0.03, f1: 0.68, r: 2.6, color: '#14191E', opacidad: 0.85, semilla: 11 },
    ],
  },

  // Pejerrey: alargado, verdoso translúcido, franja plateada con borde
  // oscuro, dos dorsales separadas (la primera chica), ojo grande.
  pejerrey: {
    largo: 290, alto: 50, pico: 0.42, hocico: 0.12, pedunculo: 0.34, lomo: 0.5,
    cola: 'horquilla', colaLargo: 62, colaAlto: 32,
    dorsales: [
      { desde: 0.42, hasta: 0.5, alto: 17, forma: 'espinosa' },
      { desde: 0.62, hasta: 0.76, alto: 21, forma: 'falcada' },
    ],
    anal: { desde: 0.55, hasta: 0.8, alto: 17, forma: 'baja' },
    pelvica: { t: 0.4, largo: 18 },
    pectoral: { largo: 28, ancho: 11, angulo: 18, f: 0.4 },
    boca: 'superior', bocaLargo: 0.055, ojo: 8, ojoT: 0.085, ojoF: 0.38, opérculo: 0.18,
    colores: { lomo: '#5A7A68', flanco: '#C6D6D2', vientre: '#F5F8F8', aletas: '#CAD8D6', iris: '#C9D3CF' },
    aletasOpacidad: 0.6,
    escamas: { opacidad: 0.35, tam: 6.5 },
    marcas: [
      { tipo: 'lineas', n: 4, f0: 0.06, f1: 0.3, t0: 0.18, t1: 1, color: '#2E4A3C', opacidad: 0.35, punteada: true },
      { tipo: 'banda', f0: 0.38, f1: 0.52, t0: 0.12, t1: 1, color: '#EEF6FA', opacidad: 0.95, borde: '#264E5E' },
    ],
  },

  // Boga: hocico romo con boca chica, gris plateada con 3 manchas oscuras.
  boga: {
    largo: 270, alto: 74, pico: 0.42, hocico: 0.5, pedunculo: 0.33, lomo: 0.52,
    cola: 'horquilla', colaLargo: 72, colaAlto: 44,
    dorsales: [{ desde: 0.4, hasta: 0.52, alto: 36, forma: 'triangular' }],
    adiposa: { t: 0.8, largo: 0.05, alto: 6 },
    anal: { desde: 0.72, hasta: 0.82, alto: 22, forma: 'triangular' },
    pelvica: { t: 0.5, largo: 22 },
    pectoral: { largo: 28, ancho: 13, angulo: 30 },
    boca: 'inferior', bocaLargo: 0.035, ojo: 6.5, opérculo: 0.2,
    colores: { lomo: '#4A564D', flanco: '#BCC2B6', vientre: '#F0EEE4', aletas: '#CF8E56', iris: '#E0C98A' },
    escamas: { opacidad: 0.5, tam: 8.5 },
    marcas: [
      { tipo: 'mancha', t: 0.36, f: 0.46, rx: 9, ry: 7, color: '#262A26', opacidad: 0.8 },
      { tipo: 'mancha', t: 0.6, f: 0.46, rx: 9, ry: 7, color: '#262A26', opacidad: 0.8 },
      { tipo: 'mancha', t: 0.86, f: 0.48, rx: 7, ry: 6, color: '#262A26', opacidad: 0.8 },
      { tipo: 'barras', n: 8, t0: 0.25, t1: 0.95, f0: 0, f1: 0.45, ancho: 6, color: '#3B443D', opacidad: 0.18, difusa: true },
    ],
  },

  // Sábalo: alto, plateado con líneas longitudinales finas, labios carnosos.
  sabalo: {
    largo: 250, alto: 104, pico: 0.42, hocico: 0.55, pedunculo: 0.3, lomo: 0.52,
    cola: 'horquilla', colaLargo: 76, colaAlto: 50,
    dorsales: [{ desde: 0.36, hasta: 0.5, alto: 46, forma: 'triangular' }],
    adiposa: { t: 0.82, largo: 0.05, alto: 6 },
    anal: { desde: 0.72, hasta: 0.82, alto: 22, forma: 'triangular' },
    pelvica: { t: 0.5, largo: 24 },
    pectoral: { largo: 30, ancho: 14, angulo: 32 },
    boca: 'terminal', bocaLargo: 0.04, ojo: 7, opérculo: 0.22, puntaF: 0.52,
    colores: { lomo: '#52606A', flanco: '#C4CED6', vientre: '#F1F3F5', aletas: '#9EA7AE', iris: '#E7D9A9' },
    escamas: { opacidad: 0.45, tam: 8 },
    marcas: [{ tipo: 'lineas', n: 9, f0: 0.08, f1: 0.82, t0: 0.24, t1: 1, color: '#36414A', opacidad: 0.4, grosor: 1.1 }],
    extras: ['labios'],
  },

  // Tararira: cilíndrica, cabezona, boca grande con dientes, aletas
  // redondeadas, cola redonda, manchas oscuras irregulares.
  tararira: {
    largo: 285, alto: 72, pico: 0.38, hocico: 0.62, pedunculo: 0.5, lomo: 0.48, curvaCabeza: 0.65,
    cola: 'redonda', colaLargo: 56, colaAlto: 38,
    dorsales: [{ desde: 0.38, hasta: 0.56, alto: 30, forma: 'redondeada' }],
    anal: { desde: 0.72, hasta: 0.84, alto: 22, forma: 'redondeada' },
    pelvica: { t: 0.5, largo: 24 },
    pectoral: { largo: 26, ancho: 16, angulo: 30 },
    boca: 'terminal', bocaLargo: 0.16, ojo: 6, opérculo: 0.25, puntaF: 0.5,
    colores: { lomo: '#363520', flanco: '#7C7246', vientre: '#CFC49A', aletas: '#6C6340', iris: '#D7A64A' },
    escamas: { opacidad: 0.4, tam: 9 },
    marcas: [
      { tipo: 'barras', n: 7, t0: 0.22, t1: 0.98, f0: 0, f1: 0.8, ancho: 12, color: '#25231A', opacidad: 0.35, difusa: true, inclinacion: 0.4 },
      { tipo: 'manchas', n: 18, t0: 0.05, t1: 0.98, f0: 0.05, f1: 0.75, r: 7, color: '#24221A', opacidad: 0.55, semilla: 5 },
    ],
    extras: ['colmillos'],
  },

  // Bagre amarillo: amarillento con hileras de manchas negras, aguijones.
  'bagre-amarillo': {
    largo: 250, alto: 62, pico: 0.3, hocico: 0.55, pedunculo: 0.34, lomo: 0.5, curvaCabeza: 0.8,
    cola: 'horquilla', colaLargo: 66, colaAlto: 40,
    dorsales: [{ desde: 0.28, hasta: 0.38, alto: 42, forma: 'triangular', espina: true }],
    adiposa: { t: 0.64, largo: 0.18, alto: 11 },
    anal: { desde: 0.74, hasta: 0.84, alto: 22, forma: 'triangular' },
    pelvica: { t: 0.48, largo: 22 },
    pectoral: { largo: 32, ancho: 12, angulo: 26 },
    boca: 'terminal', bocaLargo: 0.08, ojo: 5.5, ojoT: 0.13, ojoF: 0.3, opérculo: 0.22,
    barbas: { pares: 3, largo: 135 },
    colores: { lomo: '#7D6820', flanco: '#DABA4C', vientre: '#F6EDC6', aletas: '#C7A43C', iris: '#EAD9A0' },
    marcas: [{ tipo: 'manchas', n: 26, t0: 0.18, t1: 0.96, f0: 0.08, f1: 0.55, r: 4.6, color: '#211B0C', opacidad: 0.85, semilla: 3 }],
  },

  // Bagre blanco: plateado claro, sin manchas, barbillas largas.
  'bagre-blanco': {
    largo: 250, alto: 60, pico: 0.3, hocico: 0.55, pedunculo: 0.34, lomo: 0.5, curvaCabeza: 0.8,
    cola: 'horquilla', colaLargo: 66, colaAlto: 40,
    dorsales: [{ desde: 0.28, hasta: 0.38, alto: 40, forma: 'triangular', espina: true }],
    adiposa: { t: 0.64, largo: 0.18, alto: 10 },
    anal: { desde: 0.74, hasta: 0.84, alto: 22, forma: 'triangular' },
    pelvica: { t: 0.48, largo: 22 },
    pectoral: { largo: 32, ancho: 12, angulo: 26 },
    boca: 'terminal', bocaLargo: 0.08, ojo: 5.5, ojoT: 0.13, ojoF: 0.3, opérculo: 0.22,
    barbas: { pares: 3, largo: 125 },
    colores: { lomo: '#6F7A84', flanco: '#C9CFD4', vientre: '#F4F6F7', aletas: '#AEB5BB', iris: '#E5E2D4' },
  },

  // Bagre negro: oscuro, aleta adiposa muy larga, cabeza chata.
  'bagre-negro': {
    largo: 260, alto: 58, pico: 0.32, hocico: 0.6, pedunculo: 0.4, lomo: 0.48, curvaCabeza: 0.7,
    cola: 'escotada', colaLargo: 54, colaAlto: 34,
    dorsales: [{ desde: 0.3, hasta: 0.42, alto: 30, forma: 'redondeada' }],
    adiposa: { t: 0.55, largo: 0.34, alto: 10 },
    anal: { desde: 0.72, hasta: 0.86, alto: 18, forma: 'redondeada' },
    pelvica: { t: 0.48, largo: 20 },
    pectoral: { largo: 28, ancho: 12, angulo: 26 },
    boca: 'terminal', bocaLargo: 0.09, ojo: 5, ojoT: 0.13, ojoF: 0.3, opérculo: 0.22,
    barbas: { pares: 3, largo: 110 },
    colores: { lomo: '#28241F', flanco: '#5A5148', vientre: '#BDB3A5', aletas: '#4A433C', iris: '#BFA978' },
    marcas: [{ tipo: 'manchas', n: 12, t0: 0.1, t1: 0.95, f0: 0.05, f1: 0.5, r: 6, color: '#1B1814', opacidad: 0.4, semilla: 9 }],
  },

  // Patí: estilizado, gris azulado con muchas pintas oscuras, cola larga.
  pati: {
    largo: 300, alto: 56, pico: 0.3, hocico: 0.5, pedunculo: 0.32, lomo: 0.47, curvaCabeza: 0.75,
    cola: 'horquilla', colaLargo: 80, colaAlto: 46,
    dorsales: [{ desde: 0.3, hasta: 0.4, alto: 38, forma: 'falcada', espina: true }],
    adiposa: { t: 0.68, largo: 0.12, alto: 9 },
    anal: { desde: 0.74, hasta: 0.85, alto: 20, forma: 'triangular' },
    pelvica: { t: 0.5, largo: 22 },
    pectoral: { largo: 34, ancho: 11, angulo: 24 },
    boca: 'terminal', bocaLargo: 0.09, ojo: 5, ojoT: 0.12, ojoF: 0.3, opérculo: 0.22,
    barbas: { pares: 3, largo: 115 },
    colores: { lomo: '#4F6070', flanco: '#A7B4BF', vientre: '#F0F3F5', aletas: '#8796A3', iris: '#D9D3BD' },
    marcas: [{ tipo: 'puntos', n: 90, t0: 0.08, t1: 0.99, f0: 0.04, f1: 0.62, r: 1.8, color: '#1E2A35', opacidad: 0.75, semilla: 21 }],
  },

  // Armado: hilera de escudos con espinas sobre el flanco, cabezón, oscuro.
  armado: {
    largo: 255, alto: 78, pico: 0.3, hocico: 0.65, pedunculo: 0.32, lomo: 0.52, curvaCabeza: 0.6,
    cola: 'horquilla', colaLargo: 64, colaAlto: 40,
    dorsales: [{ desde: 0.3, hasta: 0.4, alto: 40, forma: 'triangular', espina: true }],
    adiposa: { t: 0.72, largo: 0.08, alto: 8 },
    anal: { desde: 0.74, hasta: 0.84, alto: 20, forma: 'redondeada' },
    pelvica: { t: 0.5, largo: 22 },
    pectoral: { largo: 40, ancho: 12, angulo: 22 },
    boca: 'inferior', bocaLargo: 0.06, ojo: 5, ojoT: 0.12, ojoF: 0.3, opérculo: 0.24,
    barbas: { pares: 3, largo: 46 },
    colores: { lomo: '#36312B', flanco: '#6E655A', vientre: '#BBB1A3', aletas: '#4E473F', iris: '#C9B47C' },
    marcas: [{ tipo: 'manchas', n: 10, t0: 0.1, t1: 0.95, f0: 0.05, f1: 0.6, r: 7, color: '#221E1A', opacidad: 0.35, semilla: 4 }],
    extras: ['escudos'],
  },

  // Palometa: cuerpo alto en disco, mandíbula inferior saliente con dientes,
  // panza anaranjada, vientre aserrado.
  palometa: {
    largo: 200, alto: 140, pico: 0.44, hocico: 0.72, pedunculo: 0.22, lomo: 0.48, curvaCabeza: 0.7,
    cola: 'escotada', colaLargo: 52, colaAlto: 42,
    dorsales: [{ desde: 0.46, hasta: 0.62, alto: 30, forma: 'triangular' }],
    adiposa: { t: 0.84, largo: 0.06, alto: 6 },
    anal: { desde: 0.64, hasta: 0.92, alto: 24, forma: 'baja' },
    pelvica: { t: 0.5, largo: 16 },
    pectoral: { largo: 26, ancho: 12, angulo: 34, f: 0.58 },
    boca: 'superior', bocaLargo: 0.1, ojo: 7.5, ojoT: 0.12, ojoF: 0.36, opérculo: 0.26, puntaF: 0.62,
    colores: { lomo: '#4E5862', flanco: '#B4BEC6', vientre: '#E5733F', aletas: '#7C868F', iris: '#E3433A' },
    escamas: { opacidad: 0.3, tam: 5 },
    marcas: [{ tipo: 'puntos', n: 60, t0: 0.15, t1: 0.95, f0: 0.08, f1: 0.6, r: 1.6, color: '#E9EEF2', opacidad: 0.7, semilla: 8 }],
    colaBorde: '#1C2126',
    extras: ['dientes', 'aserrado'],
  },

  // Pirá pitá: plateado, aletas y cola rojas con franja negra en la cola.
  'pira-pita': {
    largo: 270, alto: 80, pico: 0.4, hocico: 0.32, pedunculo: 0.32, lomo: 0.5,
    cola: 'horquilla', colaLargo: 80, colaAlto: 48,
    dorsales: [{ desde: 0.44, hasta: 0.54, alto: 34, forma: 'triangular' }],
    adiposa: { t: 0.82, largo: 0.05, alto: 6 },
    anal: { desde: 0.64, hasta: 0.86, alto: 22, forma: 'baja' },
    pelvica: { t: 0.46, largo: 22 },
    pectoral: { largo: 30, ancho: 13, angulo: 28 },
    boca: 'terminal', bocaLargo: 0.08, ojo: 7.5, opérculo: 0.21,
    colores: { lomo: '#4B5860', flanco: '#C6CED2', vientre: '#F2F3EF', aletas: '#DA5B38', cola: '#D9472B', iris: '#E9D7A2' },
    escamas: { opacidad: 0.5, tam: 8 },
    marcas: [{ tipo: 'mancha', t: 0.26, f: 0.36, rx: 6, ry: 8, color: '#1F2428', opacidad: 0.45 }],
    colaBanda: '#121212',
  },

  // Pacú: disco grande, gris oscuro, garganta y panza anaranjadas, boca chica.
  pacu: {
    largo: 215, alto: 140, pico: 0.44, hocico: 0.68, pedunculo: 0.24, lomo: 0.5, curvaCabeza: 0.75,
    cola: 'escotada', colaLargo: 54, colaAlto: 44,
    dorsales: [{ desde: 0.42, hasta: 0.58, alto: 34, forma: 'triangular' }],
    adiposa: { t: 0.84, largo: 0.07, alto: 7 },
    anal: { desde: 0.64, hasta: 0.9, alto: 24, forma: 'baja', color: '#6E4A36' },
    pelvica: { t: 0.5, largo: 18 },
    pectoral: { largo: 28, ancho: 13, angulo: 32 },
    boca: 'terminal', bocaLargo: 0.05, ojo: 7, ojoT: 0.12, opérculo: 0.25, puntaF: 0.55,
    colores: { lomo: '#30363B', flanco: '#6C757B', vientre: '#D7A066', aletas: '#454C52', iris: '#D8C38E' },
    escamas: { opacidad: 0.35, tam: 5.5 },
    colaBorde: '#1D2125',
  },

  // Chafalote: largo y comprimido, boca enorme hacia arriba con dos
  // colmillos largos, panza en quilla, dorsal muy atrás.
  chafalote: {
    largo: 320, alto: 60, pico: 0.36, hocico: 0.08, pedunculo: 0.3, lomo: 0.34,
    cola: 'horquilla', colaLargo: 64, colaAlto: 34,
    dorsales: [{ desde: 0.62, hasta: 0.7, alto: 22, forma: 'triangular' }],
    adiposa: { t: 0.86, largo: 0.04, alto: 5 },
    anal: { desde: 0.5, hasta: 0.94, alto: 18, forma: 'baja' },
    pelvica: { t: 0.42, largo: 12 },
    pectoral: { largo: 52, ancho: 12, angulo: 20 },
    boca: 'superior', bocaLargo: 0.14, ojo: 6, ojoT: 0.09, ojoF: 0.32, opérculo: 0.2, puntaF: 0.3,
    colores: { lomo: '#566A77', flanco: '#D6DDE1', vientre: '#F5F7F8', aletas: '#C7D0D6', iris: '#EFEAD6' },
    escamas: { opacidad: 0.25, tam: 5 },
    extras: ['colmillosLargos'],
  },

  // Carpa: alta y robusta, escamas grandes, dorsal larga, barbillas cortas.
  carpa: {
    largo: 260, alto: 100, pico: 0.42, hocico: 0.5, pedunculo: 0.36, lomo: 0.55,
    cola: 'horquilla', colaLargo: 70, colaAlto: 46,
    dorsales: [{ desde: 0.4, hasta: 0.8, alto: 30, forma: 'baja', espina: true }],
    anal: { desde: 0.74, hasta: 0.84, alto: 22, forma: 'triangular' },
    pelvica: { t: 0.5, largo: 24 },
    pectoral: { largo: 30, ancho: 14, angulo: 34 },
    boca: 'inferior', bocaLargo: 0.05, ojo: 6, opérculo: 0.22,
    barbas: { pares: 2, largo: 18 },
    colores: { lomo: '#4C3F22', flanco: '#B98F3E', vientre: '#EBD7A0', aletas: '#8B6A35', iris: '#E7C46A' },
    escamas: { opacidad: 0.7, tam: 14 },
    extras: ['labios'],
  },

  // Corvina rubia: dorada, líneas oblicuas en el lomo, boca inferior con
  // barbillitas en el mentón.
  'corvina-rubia': {
    largo: 270, alto: 80, pico: 0.34, hocico: 0.45, pedunculo: 0.34, lomo: 0.58,
    cola: 'recta', colaLargo: 54, colaAlto: 36,
    dorsales: [
      { desde: 0.32, hasta: 0.46, alto: 36, forma: 'espinosa' },
      { desde: 0.47, hasta: 0.9, alto: 24, forma: 'baja' },
    ],
    anal: { desde: 0.72, hasta: 0.8, alto: 20, forma: 'triangular', espina: true },
    pelvica: { t: 0.36, largo: 24 },
    pectoral: { largo: 34, ancho: 13, angulo: 26 },
    boca: 'inferior', bocaLargo: 0.07, ojo: 6.5, opérculo: 0.24,
    barbasMenton: { n: 5, largo: 6 },
    colores: { lomo: '#7A6440', flanco: '#D6BC7E', vientre: '#F4EAD2', aletas: '#CBA769', iris: '#EAD3A0' },
    escamas: { opacidad: 0.45, tam: 7.5 },
    marcas: [{ tipo: 'lineas', n: 9, f0: 0.0, f1: 0.5, t0: 0.22, t1: 1, color: '#4E3A1C', opacidad: 0.5, punteada: true, grosor: 1.5, inclinacion: -1.1 }],
  },

  // Corvina negra: muy alta, lomo arqueado, oscura, muchas barbillas en el
  // mentón, juveniles con bandas verticales.
  'corvina-negra': {
    largo: 255, alto: 112, pico: 0.36, hocico: 0.55, pedunculo: 0.3, lomo: 0.6, curvaCabeza: 0.8,
    cola: 'recta', colaLargo: 56, colaAlto: 40,
    dorsales: [
      { desde: 0.32, hasta: 0.46, alto: 46, forma: 'espinosa' },
      { desde: 0.47, hasta: 0.86, alto: 28, forma: 'baja' },
    ],
    anal: { desde: 0.7, hasta: 0.8, alto: 24, forma: 'triangular', espina: true },
    pelvica: { t: 0.38, largo: 26 },
    pectoral: { largo: 34, ancho: 14, angulo: 28 },
    boca: 'inferior', bocaLargo: 0.07, ojo: 7, opérculo: 0.25,
    barbasMenton: { n: 11, largo: 11 },
    colores: { lomo: '#252628', flanco: '#58595C', vientre: '#ACAAA3', aletas: '#3A3B3E', iris: '#C2B490' },
    escamas: { opacidad: 0.5, tam: 9 },
    marcas: [{ tipo: 'barras', n: 5, t0: 0.22, t1: 0.92, f0: 0, f1: 0.85, ancho: 14, color: '#141516', opacidad: 0.4, difusa: true }],
  },

  // Pescadilla: alargada, plateada azulada, boca grande con dos caninos.
  pescadilla: {
    largo: 290, alto: 64, pico: 0.38, hocico: 0.15, pedunculo: 0.32, lomo: 0.5,
    cola: 'escotada', colaLargo: 58, colaAlto: 34,
    dorsales: [
      { desde: 0.36, hasta: 0.46, alto: 28, forma: 'espinosa' },
      { desde: 0.47, hasta: 0.86, alto: 18, forma: 'baja' },
    ],
    anal: { desde: 0.72, hasta: 0.82, alto: 18, forma: 'triangular' },
    pelvica: { t: 0.38, largo: 20 },
    pectoral: { largo: 30, ancho: 12, angulo: 22 },
    boca: 'superior', bocaLargo: 0.12, ojo: 7, opérculo: 0.23,
    colores: { lomo: '#61768D', flanco: '#D5DDE5', vientre: '#F6F8F9', aletas: '#D6C893', iris: '#E8E0C4' },
    escamas: { opacidad: 0.35, tam: 6 },
    marcas: [{ tipo: 'puntos', n: 50, t0: 0.2, t1: 0.98, f0: 0.04, f1: 0.34, r: 1.2, color: '#2E3D4E', opacidad: 0.45, semilla: 13 }],
    extras: ['colmillos'],
  },

  // Lenguado: chato (se ve el lado de los ojos), ambos ojos juntos,
  // aletas que lo bordean enteras, manchas con ocelos.
  lenguado: {
    largo: 260, alto: 128, pico: 0.46, hocico: 0.35, pedunculo: 0.26, lomo: 0.5, curvaCabeza: 0.8,
    cola: 'redonda', colaLargo: 50, colaAlto: 30,
    dorsales: [{ desde: 0.06, hasta: 0.94, alto: 16, forma: 'baja' }],
    anal: { desde: 0.26, hasta: 0.93, alto: 15, forma: 'baja' },
    pelvica: { t: 0.24, largo: 12 },
    pectoral: { largo: 22, ancho: 10, angulo: 12, f: 0.5 },
    boca: 'superior', bocaLargo: 0.1, ojo: 6.5, ojoT: 0.14, ojoF: 0.3, opérculo: 0.24, puntaF: 0.42,
    ojo2: { t: 0.11, f: 0.16 },
    colores: { lomo: '#5D4C35', flanco: '#8F7B5D', vientre: '#A48F70', aletas: '#7C6A50', iris: '#D9C58F' },
    escamas: { opacidad: 0.3, tam: 4.5 },
    marcas: [
      { tipo: 'manchas', n: 30, t0: 0.08, t1: 0.98, f0: 0.08, f1: 0.92, r: 6, color: '#3E3122', opacidad: 0.4, semilla: 17 },
      { tipo: 'puntos', n: 50, t0: 0.08, t1: 0.98, f0: 0.08, f1: 0.92, r: 1.6, color: '#E6D9BE', opacidad: 0.45, semilla: 23 },
      { tipo: 'mancha', t: 0.55, f: 0.25, rx: 7, color: '#2A2016', opacidad: 0.75 },
      { tipo: 'mancha', t: 0.55, f: 0.75, rx: 7, color: '#2A2016', opacidad: 0.75 },
      { tipo: 'mancha', t: 0.8, f: 0.5, rx: 6, color: '#2A2016', opacidad: 0.75 },
    ],
  },

  // Brótola: alargada, marrón, barbilla en el mentón, aletas pélvicas como
  // filamentos, dorsal y anal largas.
  brotola: {
    largo: 290, alto: 64, pico: 0.3, hocico: 0.5, pedunculo: 0.3, lomo: 0.5,
    cola: 'redonda', colaLargo: 46, colaAlto: 28,
    dorsales: [
      { desde: 0.28, hasta: 0.36, alto: 26, forma: 'redondeada' },
      { desde: 0.38, hasta: 0.94, alto: 16, forma: 'baja' },
    ],
    anal: { desde: 0.44, hasta: 0.93, alto: 14, forma: 'baja' },
    pelvica: { t: 0.2, largo: 8 },
    pectoral: { largo: 26, ancho: 12, angulo: 22 },
    boca: 'terminal', bocaLargo: 0.09, ojo: 7.5, opérculo: 0.22,
    barbasMenton: { n: 1, largo: 10 },
    colores: { lomo: '#4A3C2C', flanco: '#8F7858', vientre: '#E4D8C1', aletas: '#6F5B44', iris: '#D8C08A', lineaLateral: '#F0E4CC' },
    escamas: { opacidad: 0.2, tam: 4 },
    marcas: [{ tipo: 'manchas', n: 14, t0: 0.1, t1: 0.95, f0: 0.05, f1: 0.5, r: 6, color: '#3B2E21', opacidad: 0.3, semilla: 2 }],
    extras: ['filamentos'],
  },

  // Burriqueta: boca inferior con una barbilla gruesa, primera dorsal alta
  // y puntiaguda, barras oblicuas oscuras.
  burriqueta: {
    largo: 280, alto: 64, pico: 0.32, hocico: 0.55, pedunculo: 0.34, lomo: 0.56,
    cola: 'escotada', colaLargo: 54, colaAlto: 32,
    dorsales: [
      { desde: 0.3, hasta: 0.4, alto: 40, forma: 'espinosa' },
      { desde: 0.42, hasta: 0.88, alto: 18, forma: 'baja' },
    ],
    anal: { desde: 0.72, hasta: 0.82, alto: 16, forma: 'triangular' },
    pelvica: { t: 0.36, largo: 20 },
    pectoral: { largo: 30, ancho: 12, angulo: 24 },
    boca: 'inferior', bocaLargo: 0.06, ojo: 5.5, opérculo: 0.23,
    barbasMenton: { n: 1, largo: 9 },
    colores: { lomo: '#454A4F', flanco: '#A4A9AC', vientre: '#EEEEEA', aletas: '#7D8286', iris: '#D7CFB6' },
    escamas: { opacidad: 0.4, tam: 6 },
    marcas: [{ tipo: 'barras', n: 7, t0: 0.22, t1: 0.92, f0: 0, f1: 0.62, ancho: 9, color: '#24282B', opacidad: 0.45, inclinacion: -0.8, difusa: true }],
  },

  // Lisa: cilíndrica, cabeza ancha, dos dorsales separadas (primera de 4
  // espinas), rayas longitudinales oscuras.
  lisa: {
    largo: 285, alto: 64, pico: 0.38, hocico: 0.55, pedunculo: 0.4, lomo: 0.5, curvaCabeza: 0.8,
    cola: 'horquilla', colaLargo: 66, colaAlto: 38,
    dorsales: [
      { desde: 0.42, hasta: 0.48, alto: 22, forma: 'espinosa' },
      { desde: 0.66, hasta: 0.74, alto: 20, forma: 'falcada' },
    ],
    anal: { desde: 0.64, hasta: 0.74, alto: 18, forma: 'falcada' },
    pelvica: { t: 0.42, largo: 20 },
    pectoral: { largo: 26, ancho: 11, angulo: 14, f: 0.38 },
    boca: 'terminal', bocaLargo: 0.04, ojo: 6.5, ojoT: 0.08, opérculo: 0.19, puntaF: 0.52,
    colores: { lomo: '#3A4A58', flanco: '#B8C3CA', vientre: '#F0F2F3', aletas: '#8E9BA6', iris: '#E5DFC9' },
    escamas: { opacidad: 0.55, tam: 9 },
    marcas: [{ tipo: 'lineas', n: 7, f0: 0.08, f1: 0.66, t0: 0.18, t1: 1, color: '#2E3B47', opacidad: 0.5, grosor: 1.6 }],
  },

  // Anchoa de banco: lomo verde azulado, flancos plateados, boca grande con
  // dientes, mancha negra en la base de la pectoral.
  anchoa: {
    largo: 280, alto: 70, pico: 0.4, hocico: 0.25, pedunculo: 0.32, lomo: 0.5,
    cola: 'horquilla', colaLargo: 70, colaAlto: 42,
    dorsales: [
      { desde: 0.36, hasta: 0.44, alto: 16, forma: 'espinosa' },
      { desde: 0.48, hasta: 0.76, alto: 22, forma: 'baja' },
    ],
    anal: { desde: 0.54, hasta: 0.78, alto: 20, forma: 'baja' },
    pelvica: { t: 0.38, largo: 20 },
    pectoral: { largo: 28, ancho: 12, angulo: 26 },
    boca: 'terminal', bocaLargo: 0.13, ojo: 7, opérculo: 0.22,
    colores: { lomo: '#2F6470', flanco: '#C0D1D5', vientre: '#F2F5F5', aletas: '#9AB2B8', iris: '#E7D99E' },
    escamas: { opacidad: 0.35, tam: 6 },
    marcas: [{ tipo: 'mancha', t: 0.255, f: 0.6, rx: 4.5, ry: 6, color: '#0E1A1E', opacidad: 0.85 }],
    extras: ['colmillos'],
  },

  // Gatuzo: tiburón chico, gris con pintitas blancas, ojo almendrado,
  // hendiduras branquiales, cola heterocerca.
  gatuzo: {
    largo: 310, alto: 56, pico: 0.36, hocico: 0.2, pedunculo: 0.3, lomo: 0.5,
    cola: 'tiburon', colaLargo: 80, colaAlto: 38,
    dorsales: [
      { desde: 0.36, hasta: 0.48, alto: 34, forma: 'triangular' },
      { desde: 0.7, hasta: 0.8, alto: 26, forma: 'triangular' },
    ],
    anal: { desde: 0.78, hasta: 0.85, alto: 12, forma: 'triangular' },
    pelvica: { t: 0.6, largo: 18 },
    pectoral: { largo: 46, ancho: 20, angulo: 34, f: 0.75 },
    boca: 'inferior', bocaLargo: 0.07, ojo: 5.5, ojoT: 0.11, ojoF: 0.36, opérculo: 0.28, puntaF: 0.42,
    ojoAlmendra: true,
    colores: { lomo: '#5C6369', flanco: '#959CA2', vientre: '#EEEEEA', aletas: '#6E767C', iris: '#D2D6C4' },
    marcas: [{ tipo: 'puntos', n: 40, t0: 0.12, t1: 0.96, f0: 0.05, f1: 0.42, r: 1.4, color: '#F4F6F6', opacidad: 0.75, semilla: 31 }],
    extras: ['branquias'],
  },
}
