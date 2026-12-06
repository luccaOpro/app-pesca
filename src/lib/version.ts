export const APP_VERSION = '1.8.0'

export interface NotaVersion {
  version: string
  items:   string[]
}

export const NOTAS_ACTUALES: NotaVersion = {
  version: '1.8.0',
  items: [
    'Inicio nuevo: el pique sobre una carta náutica',
    'El agua sube y baja por la playa con la marea real, y las rachas cruzan el agua con el viento de ahora',
    'La rosa de los vientos funciona como brújula: gira con el teléfono y te dice si el viento te da de frente, de costado o de espalda (tocala para dejar el norte fijo)',
    'La cartela dice a qué hora de hoy va a estar mejor el pique',
  ],
}
