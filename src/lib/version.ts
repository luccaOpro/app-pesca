export const APP_VERSION = '1.6.0'

export interface NotaVersion {
  version: string
  items:   string[]
}

export const NOTAS_ACTUALES: NotaVersion = {
  version: '1.6.0',
  items: [
    'La app ahora se llama Pique y tiene ícono nuevo',
    'El ícono muestra el pique del momento: se llena y cambia de color hora a hora (se puede apagar en Ajustes)',
    'Copia de seguridad: en Ajustes podés guardar tu bitácora en un archivo y volver a cargarla en otro teléfono',
    'Se quitaron los mapas sin conexión y la capa Oscuro: los servidores de mapas no permiten usarlos así en una app publicada',
    'Créditos de los datos y política de privacidad en Ajustes',
    'El aviso de hombre al agua muestra el número de emergencias de Prefectura',
  ],
}
