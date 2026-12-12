/* Staff sign-in: login + password → a 12-hour token, kept in localStorage so a reload keeps the session.
   Any 401 (expired, the password changed elsewhere, the account switched off) signs out to the login page. */
import { api, onUnauthorized, setToken } from '@shared/api'
import { createStore } from '@shared/store'
import type { Staff, StaffToken } from '../types'
import { queryClient } from './client'

const SAVED = 'kct-admin-session'
interface Session { token: string; staff: Staff; until: number }

function saved(): Session | null {
  try {
    const s = JSON.parse(localStorage.getItem(SAVED) ?? 'null') as Session | null
    return s && s.until > Date.now() ? s : null
  } catch {
    return null
  }
}

export const session = createStore<Session | null>(saved())
setToken(session.get()?.token ?? null)

function keep(s: Session | null) {
  setToken(s?.token ?? null)
  session.set(s)
  try {
    if (s) localStorage.setItem(SAVED, JSON.stringify(s))
    else localStorage.removeItem(SAVED)
  } catch { /* storage closed: the session lives until the tab closes */ }
}
const fromToken = (r: StaffToken): Session => ({ token: r.access_token, staff: r.staff, until: Date.now() + r.expires_in * 1000 })

onUnauthorized(async () => {
  logout()
  return false
})

export async function login(username: string, password: string) {
  keep(fromToken(await api<StaffToken>('/admin/auth/login', { body: { username, password }, retry401: false })))
}
export function logout() {
  keep(null)
  queryClient.clear()
}
/** The new token replaces the old one; every other session of this account stops working. */
export async function changePassword(oldPassword: string, newPassword: string) {
  keep(fromToken(await api<StaffToken>('/admin/me/password', { body: { old_password: oldPassword, new_password: newPassword } })))
}

export const useStaff = () => session.use()?.staff ?? null
