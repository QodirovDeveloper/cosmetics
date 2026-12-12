/* Who uses the app. Inside Telegram: initData → POST /auth/telegram → a 24-hour token kept in memory only (every
   open signs in again, a 401 signs in once more and repeats the request). In a normal browser: a guest who can
   browse the catalog. Registration (phone, second phone, address) is asked only when an action needs it. */
import { api, ApiError, errorCode, onUnauthorized, setToken } from '@shared/api'
import type { Me } from '@shared/types'
import { t } from '../i18n'
import { gate, queryClient } from './client'
import { createStore } from '@shared/store'
import { tg } from './telegram'

let signing: Promise<Me> | null = null
function signIn(): Promise<Me> {
  signing ??= api<{ access_token: string; user: Me }>('/auth/telegram', { body: { init_data: tg?.initData }, retry401: false })
    .then(r => {
      setToken(r.access_token)
      queryClient.setQueryData(['me'], r.user)
      return r.user
    })
    .finally(() => { signing = null })
  return signing
}
/* A token older than 24 h is renewed with initData; when initData itself is too old (the app stayed open for a
   day), only reopening helps, so the app says that instead of failing request by request. */
onUnauthorized(async () => {
  if (!tg) return false
  try {
    await signIn()
    return true
  } catch (e) {
    if (errorCode(e) === 'invalid_init_data') gate.set('reopen')
    return false
  }
})

/** First thing on open: sign in (inside Telegram). */
export async function boot() {
  if (!tg) {
    gate.set('ready')
    return
  }
  gate.set('loading')
  try {
    await signIn()
    gate.set('ready')
  } catch (e) {
    const code = errorCode(e)
    gate.set(code === 'user_blocked' ? 'blocked' : code === 'invalid_init_data' ? 'reopen' : 'error')
  }
}

/** The open registration sheet's answer: true once the profile is complete, false when the user closed it. */
export const registration = createStore<((done: boolean) => void) | null>(null)
function askRegistration(): Promise<void> {
  registration.get()?.(false)
  return new Promise((resolve, reject) => {
    registration.set(done => {
      registration.set(null)
      if (done) resolve()
      else reject(new ApiError(0, 'cancelled', ''))
    })
  })
}

/** Runs an action that needs a registered customer (like, cart, order, review). The registration sheet opens
 *  first when the profile is not complete — or when the server answers 403 registration_required — and the action
 *  runs again after it. Throws code "cancelled" when the user closes the sheet. */
export async function withAccount<T>(action: () => Promise<T>): Promise<T> {
  if (!tg) throw new ApiError(0, 'telegram_only', t('openInTelegram'))
  if (queryClient.getQueryData<Me>(['me'])?.is_registered === false) await askRegistration()
  try {
    return await action()
  } catch (e) {
    if (errorCode(e) !== 'registration_required') throw e
    await askRegistration()
    return action()
  }
}
