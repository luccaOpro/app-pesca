/** Convierte WMO weather code a emoji */
export function wmoEmoji(code: number): string {
  if (code === 0)                  return '☀️'
  if (code <= 3)                   return '⛅'
  if (code <= 48)                  return '🌫️'
  if (code <= 67)                  return '🌧️'
  if (code <= 77)                  return '❄️'
  if (code <= 82)                  return '🌦️'
  if (code <= 86)                  return '❄️'
  return '⛈️'
}

/** Descripción corta del WMO code */
export function wmoLabel(code: number): string {
  if (code === 0)                  return 'Despejado'
  if (code <= 2)                   return 'Mayormente despejado'
  if (code <= 3)                   return 'Parcialmente nublado'
  if (code <= 48)                  return 'Niebla'
  if (code <= 55)                  return 'Llovizna'
  if (code <= 67)                  return 'Lluvia'
  if (code <= 77)                  return 'Nieve'
  if (code <= 82)                  return 'Chubascos'
  if (code <= 86)                  return 'Nevada'
  return 'Tormenta'
}

/**
 * Color del viento según fuerza:
 *  - calmo (0-5 kt):   teal
 *  - moderado (6-15):  verde-amarillo
 *  - fuerte (16-25):   ámbar
 *  - peligroso (>25):  rojo
 */
export function colorViento(kts: number): string {
  if (kts <=  5) return '#00D1BD'
  if (kts <= 10) return '#86EFAC'
  if (kts <= 15) return '#FBBF24'
  if (kts <= 25) return '#F97316'
  return '#EF4444'
}
