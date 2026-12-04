export const APP_VERSION = '1.5.0'

export interface NotaVersion {
  version: string
  items:   string[]
}

export const NOTAS_ACTUALES: NotaVersion = {
  version: '1.5.0',
  items: [
    'Bitácora con logros, niveles y ranking de tus mejores piezas',
    'Fichero de 25 especies de la zona con láminas ilustradas y fotos',
    'La grabación de la salida ya no se corta al cambiar de pestaña, y se retoma si el teléfono cierra la app',
    'Mapas sin conexión: ahora se usan todas las zonas descargadas',
    'Clima y mareas guardados en el teléfono: sin señal ves los últimos datos',
    'Horarios solunares calculados con la posición real de la luna',
    'Horas de marea más precisas y puntaje de pique que mira antes y después del cambio de marea',
    'Botón para reintentar el GPS si se negó el permiso',
  ],
}
