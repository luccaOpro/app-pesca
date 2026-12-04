/**
 * Especificación para dibujar un pez en estilo ilustración científica.
 * Todas las posiciones a lo largo del cuerpo usan `t` ∈ [0, 1]
 * (0 = hocico, 1 = pedúnculo caudal). Las posiciones verticales dentro del
 * cuerpo usan `f` ∈ [0, 1] (0 = lomo, 1 = vientre) en ese punto.
 */

export type FormaAleta = 'triangular' | 'falcada' | 'redondeada' | 'baja' | 'espinosa'
export type FormaCola  = 'horquilla' | 'escotada' | 'recta' | 'redonda' | 'tiburon'
export type Boca       = 'terminal' | 'inferior' | 'superior'

export interface Aleta {
  desde: number
  hasta: number
  alto:  number          // px
  forma: FormaAleta
  /** Primer radio grueso (espina de bagres) */
  espina?: boolean
  color?: string
}

export type Marca =
  | { tipo: 'banda';  f0: number; f1: number; t0?: number; t1?: number; color: string; opacidad?: number; borde?: string }
  | { tipo: 'lineas'; n: number; f0: number; f1: number; t0?: number; t1?: number; color: string; opacidad?: number;
      grosor?: number; punteada?: boolean; inclinacion?: number }
  | { tipo: 'barras'; n: number; t0: number; t1: number; f0?: number; f1?: number; ancho: number; color: string;
      opacidad?: number; inclinacion?: number; difusa?: boolean }
  | { tipo: 'puntos'; n: number; t0: number; t1: number; f0: number; f1: number; r: number; color: string;
      opacidad?: number; semilla?: number }
  | { tipo: 'manchas'; n: number; t0: number; t1: number; f0: number; f1: number; r: number; color: string;
      opacidad?: number; semilla?: number }
  | { tipo: 'mancha'; t: number; f: number; rx: number; ry?: number; color: string; opacidad?: number }

export interface EspecPez {
  largo:     number      // largo del cuerpo sin cola (px, sobre lienzo 400×220)
  alto:      number      // alto máximo del cuerpo (px)
  pico:      number      // t donde el cuerpo es más alto
  hocico:    number      // 0 = puntiagudo · 1 = romo
  pedunculo: number      // alto del pedúnculo relativo al alto máximo
  lomo:      number      // fracción del alto por encima del eje (0.5 simétrico)
  curvaCabeza?: number   // exponente del perfil de la cabeza (<1 = cabeza más llena)
  picoVientre?: number   // t del punto más bajo del vientre (si difiere de `pico`)

  cola:      FormaCola
  colaLargo: number
  colaAlto:  number      // semialto de la cola

  dorsales:  Aleta[]
  anal?:     Aleta
  adiposa?:  { t: number; largo: number; alto: number }
  pelvica?:  { t: number; largo: number }
  pectoral:  { largo: number; ancho: number; angulo: number; f?: number }

  boca:      Boca
  bocaLargo?: number     // fracción del largo
  ojo:       number      // radio px
  ojoT?:     number
  ojoF?:     number      // 0 = lomo, 0.5 = eje
  opérculo?: number      // t del borde del opérculo
  barbas?:   { pares: number; largo: number }
  barbasMenton?: { n: number; largo: number }

  colores: {
    lomo:    string
    flanco:  string
    vientre: string
    aletas:  string
    cola?:   string
    iris?:   string
    lineaLateral?: string
  }
  escamas?:  { opacidad: number; tam: number }
  marcas?:   Marca[]
  colaBanda?: string           // franja horizontal en la cola (dorado, pirá pitá)
  colaBorde?: string           // borde oscuro de la cola
  extras?: Array<'colmillos' | 'colmillosLargos' | 'escudos' | 'filamentos' | 'branquias' | 'aserrado' | 'dientes' | 'labios'>
  /** Segundo ojo visible (peces planos: ambos ojos del mismo lado) */
  ojo2?: { t: number; f: number }
  /** Ojo de tiburón: almendrado */
  ojoAlmendra?: boolean
  /** Posición vertical de la punta del hocico (f). Por defecto según la boca. */
  puntaF?: number
  /** Opacidad de las aletas (translúcidas en pejerrey, etc.) */
  aletasOpacidad?: number
}
