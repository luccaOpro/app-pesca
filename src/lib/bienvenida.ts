export const CLAVE_BIENVENIDA = 'pesca:bienvenida'

/** Mostrar la bienvenida solo a quien abre la app por primera vez (no a quien ya la usaba). */
export function debeMostrarBienvenida(): boolean {
  try {
    if (localStorage.getItem(CLAVE_BIENVENIDA)) return false
    const yaLaUsaba = ['pesca:location', 'pesca:capturas', 'notasVersionVistas'].some(k => localStorage.getItem(k) !== null)
    if (yaLaUsaba) { localStorage.setItem(CLAVE_BIENVENIDA, '1'); return false }
    return true
  } catch { return false }
}
