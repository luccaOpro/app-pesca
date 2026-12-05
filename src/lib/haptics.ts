import { Capacitor } from '@capacitor/core'
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'

/** Click ligero — para confirmaciones, toggles, taps importantes. */
export async function hapticTap(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return
  try { await Haptics.impact({ style: ImpactStyle.Light }) } catch { /* ignore */ }
}

/** Doble pulso suave — para arranque/fin de grabación, MOB. */
export async function hapticMedium(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return
  try { await Haptics.impact({ style: ImpactStyle.Medium }) } catch { /* ignore */ }
}

/** Patrón de éxito (Android: doble pulso corto). */
export async function hapticSuccess(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return
  try { await Haptics.notification({ type: NotificationType.Success }) } catch { /* ignore */ }
}

/** Patrón de advertencia (Android: pulso medio sostenido). */
export async function hapticWarning(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return
  try { await Haptics.notification({ type: NotificationType.Warning }) } catch { /* ignore */ }
}

/** Patrón de error/destructivo (Android: triple pulso). */
export async function hapticError(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return
  try { await Haptics.notification({ type: NotificationType.Error }) } catch { /* ignore */ }
}
