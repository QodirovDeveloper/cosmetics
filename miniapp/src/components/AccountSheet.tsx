/* Registration, and later edits, in one full-screen sheet styled as mcosmetic's sign-in (SPEC §4):
   1) the main phone — Telegram's contact button sends it to the bot, then GET /me is asked 5 times, 1 s apart;
   2) name, a second phone (not the same as the main one) and the delivery point on the map → PATCH /me. */
import { Phone } from 'lucide-react'
import { lazy, Suspense, useState, type FormEvent } from 'react'
import { errorCode } from '@shared/api'
import { formatPhone, maskPhone, toE164 } from '@shared/format'
import type { LatLng, Me } from '@shared/types'
import { reloadMe, useMe, useUpdateMe } from '../api/user'
import { t } from '../i18n'
import { requestContact } from '../lib/telegram'
import { showError, toast } from '../lib/toast'
import Sheet from './Sheet'
import { Button, Field, inputClass, Skeleton } from './ui'

const MapPicker = lazy(() => import('./MapPicker'))
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export default function AccountSheet({ open, mode, onDone, onClose }:
  { open: boolean; mode: 'register' | 'edit'; onDone: () => void; onClose: () => void }) {
  const { data: me } = useMe()
  return (
    <Sheet open={open && !!me} onClose={onClose} title={mode === 'edit' ? t('regEditTitle') : t('regTitle')} full>
      {me && (me.phone ? <ProfileForm me={me} mode={mode} onDone={onDone} /> : <PhoneStep />)}
    </Sheet>
  )
}

function PhoneStep() {
  const [state, setState] = useState<'idle' | 'waiting' | 'failed'>('idle')
  const ask = async () => {
    setState('waiting')
    if (!(await requestContact())) {
      setState('idle')
      return
    }
    for (let i = 0; i < 5; i++) {
      await sleep(1000)
      /* once the phone is there, the sheet shows the form by itself */
      if ((await reloadMe().catch(() => null))?.phone) return
    }
    setState('failed')
  }
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="grid size-20 place-items-center rounded-full bg-brand-soft text-brand"><Phone className="size-9" strokeWidth={1.6} /></span>
      <h3 className="text-[32px] leading-9 font-medium">{t('authTitle')}</h3>
      <p className="text-sm text-muted">{t('regPhoneText')}</p>
      {state === 'waiting' && <p className="text-sm text-muted">{t('regPhoneWaiting')}</p>}
      {state === 'failed' && <p className="text-sm text-danger">{t('regPhoneFailed')}</p>}
      <Button size="lg" className="mt-2 w-full" loading={state === 'waiting'} onClick={ask}>{t('regPhoneButton')}</Button>
    </div>
  )
}

type Errors = Partial<Record<'name' | 'phone2' | 'place', string>>

function ProfileForm({ me, mode, onDone }: { me: Me; mode: 'register' | 'edit'; onDone: () => void }) {
  const [name, setName] = useState(me.full_name)
  const [phone2, setPhone2] = useState(me.phone2 ? maskPhone(me.phone2) : '')
  const [place, setPlace] = useState<LatLng | null>(me.location)
  const [errors, setErrors] = useState<Errors>({})
  const update = useUpdateMe()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const e164 = toE164(phone2)
    const found: Errors = {
      name: name.trim().length < 2 ? t('nameInvalid') : undefined,
      phone2: !e164 ? t('phoneInvalid') : e164 === me.phone ? t('phoneSame') : undefined,
      place: place ? undefined : t('locationRequired'),
    }
    setErrors(found)
    if (!e164 || !place || found.name || found.phone2) return
    update.mutate(
      { full_name: name.trim(), phone2: e164, location: place },
      {
        onSuccess: saved => {
          if (!saved.is_registered) return
          toast(mode === 'edit' ? t('saved') : t('regDone'))
          onDone()
        },
        onError: err => (errorCode(err) === 'same_phone' ? setErrors({ phone2: t('phoneSame') }) : showError(err)),
      },
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <Field label={t('mainPhone')} as="div">
        <div className={`${inputClass} flex items-center text-muted`}>{formatPhone(me.phone ?? '')}</div>
      </Field>
      <Field label={t('fullName')} error={errors.name}>
        <input value={name} onChange={e => setName(e.target.value)} maxLength={128} autoComplete="name" className={inputClass} />
      </Field>
      <Field label={t('phone2')} hint={t('phone2Hint')} error={errors.phone2}>
        {/* "+998" stays put; only the 9 digits after it can be typed */}
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2">+998</span>
          <input value={phone2} onChange={e => setPhone2(maskPhone(e.target.value))} inputMode="numeric" autoComplete="tel-national" placeholder="90 123 45 67" className={`${inputClass} pl-16!`} />
        </div>
      </Field>
      <Field label={t('address')} hint={t('locationHint')} error={errors.place} as="div">
        <Suspense fallback={<Skeleton className="h-64" />}>
          <MapPicker value={place} onChange={setPlace} />
        </Suspense>
      </Field>
      <Button type="submit" size="lg" className="mt-2" loading={update.isPending}>{mode === 'edit' ? t('save') : t('regSubmit')}</Button>
    </form>
  )
}
