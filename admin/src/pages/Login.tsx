import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router'
import { LogoBadge } from '@shared/Logo'
import { MadeBy } from '@shared/MadeBy'
import { Button, Field, inputClass } from '../components/ui'
import { login, useStaff } from '../lib/auth'

/** Staff sign-in. After it the panel opens the page that asked for it (e.g. an order from the Telegram group).
 *  Five wrong tries in 15 minutes lock the login for a while (429, the server's message says how long). */
export default function Login() {
  const staff = useStaff()
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/'
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (staff) return <Navigate to={from} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(username.trim(), password)
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : 'Kirib boʻlmadi')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid min-h-dvh grid-rows-[1fr_auto] place-items-center gap-4 bg-[#f7f6f7] p-4">
      <form onSubmit={submit} className="flex w-full max-w-sm flex-col gap-4 rounded-3xl bg-elevated p-8 shadow-float">
        <div className="flex justify-center"><LogoBadge size={128} /></div>
        <h1 className="text-center text-xl font-semibold">Boshqaruv paneli</h1>
        <Field label="Login">
          <input autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} maxLength={32} className={inputClass} required autoFocus />
        </Field>
        <Field label="Parol">
          <input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} maxLength={128} className={inputClass} required />
        </Field>
        {error && <p className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>}
        <Button type="submit" loading={busy} className="mt-1">Kirish</Button>
      </form>
      <MadeBy />
    </div>
  )
}
