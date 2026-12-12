import { errorCode } from '@shared/api'
import { createStore } from '@shared/store'

export interface Toast { id: number; text: string; kind: 'ok' | 'error' }
export const toasts = createStore<Toast | null>(null)
let timer = 0

/** A short message in the corner that hides itself. */
export function toast(text: string, kind: Toast['kind'] = 'ok') {
  window.clearTimeout(timer)
  toasts.set({ id: Date.now(), text, kind })
  timer = window.setTimeout(() => toasts.set(null), kind === 'error' ? 6000 : 3000)
}

/** The server's `detail` (already in Uzbek); 401 is handled by signing out, so it is not shown. */
export function showError(e: unknown) {
  if (errorCode(e) === 'invalid_token' || errorCode(e) === 'not_authenticated') return
  toast(e instanceof Error && e.message ? e.message : 'Xatolik yuz berdi', 'error')
}
