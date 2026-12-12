import { errorCode } from '@shared/api'
import { t } from '../i18n'
import { createStore } from '@shared/store'
import { haptic } from './telegram'

export interface Toast { id: number; text: string; kind: 'ok' | 'error' }
export const toasts = createStore<Toast | null>(null)
let timer = 0

/** A short message over the page that hides itself. */
export function toast(text: string, kind: Toast['kind'] = 'ok') {
  window.clearTimeout(timer)
  toasts.set({ id: Date.now(), text, kind })
  haptic(kind === 'ok' ? 'success' : 'error')
  timer = window.setTimeout(() => toasts.set(null), 2800)
}

/** The server's `detail` (already in the user's language) or a general message. Silent for a closed registration
 *  sheet and for a blocked account, which has its own screen. */
export function showError(e: unknown) {
  const code = errorCode(e)
  if (code === 'cancelled' || code === 'user_blocked') return
  toast(e instanceof Error && e.message ? e.message : t('errorTitle'), 'error')
}
