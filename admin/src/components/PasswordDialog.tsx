import { useState, type FormEvent } from 'react'
import { errorCode } from '@shared/api'
import { changePassword } from '../lib/auth'
import { showError, toast } from '../lib/toast'
import { Button, Field, inputClass, Modal } from './ui'

/** The signed-in staff member's own password (old → new). Other sessions of the account stop working. */
export default function PasswordDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [old, setOld] = useState('')
  const [next, setNext] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (next.length < 8) return setError('Yangi parol kamida 8 belgi boʻlsin')
    setBusy(true)
    try {
      await changePassword(old, next)
      toast('Parol almashtirildi')
      setOld('')
      setNext('')
      onClose()
    } catch (err) {
      if (errorCode(err) === 'wrong_password') setError('Joriy parol notoʻgʻri')
      else showError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open={open} title="Parolni almashtirish" onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Field label="Joriy parol">
          <input type="password" autoComplete="current-password" value={old} onChange={e => setOld(e.target.value)} className={inputClass} required />
        </Field>
        <Field label="Yangi parol" hint="Kamida 8 belgi" error={error}>
          <input type="password" autoComplete="new-password" value={next} onChange={e => { setNext(e.target.value); setError('') }} className={inputClass} required />
        </Field>
        <Button type="submit" loading={busy}>Saqlash</Button>
      </form>
    </Modal>
  )
}
