export const APP_VERSION = '1.4.1'

export interface NotaVersion {
  version: string
  items:   string[]
}

export const NOTAS_ACTUALES: NotaVersion = {
  version: '1.4.1',
  items: [
    'Si el permiso de GPS está denegado, ahora hay un botón "Activar GPS" para reintentarlo',
    'La búsqueda de actualizaciones se ejecuta al volver del fondo (no hace falta cerrar la app)',
    'Arreglo: al mantener presionado el mapa ya no se crean dos spots tentativos a la vez',
    'Limpieza interna y mejor mensaje cuando el GPS no está disponible',
  ],
}
