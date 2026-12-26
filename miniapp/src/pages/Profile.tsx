import { ChevronRight, Heart, History, MapPin, Package, PenLine, Phone, Truck, Wallet, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { formatPhone, mapLink } from '@shared/format'
import { useClearSearches, useMe } from '../api/user'
import AccountSheet from '../components/AccountSheet'
import { LogoBadge } from '@shared/Logo'
import { MadeBy } from '@shared/MadeBy'
import { Button } from '../components/ui'
import { t } from '../i18n'
import { withAccount } from '../lib/session'
import { openBot, openLink } from '../lib/telegram'
import { showError, toast } from '../lib/toast'

/** Before registration: mcosmetic's "sign in or register" screen (here the number comes from Telegram, no SMS).
 *  After it: the customer's data, orders and favourites. */
export default function Profile() {
  const { data: me } = useMe()
  const clearSearches = useClearSearches()
  const [editing, setEditing] = useState(false)

  if (!me?.is_registered) {
    return (
      <>
        <div className="flex min-h-[70dvh] flex-col items-center justify-center gap-4 px-8 text-center">
          <LogoBadge size={140} />
          <h1 className="mt-2 text-[32px] leading-9 font-medium">{t('authTitle')}</h1>
          <p className="text-sm text-muted">{me ? t('authText') : t('guestNote')}</p>
          <Button size="lg" className="mt-2 w-full" onClick={() => (me ? withAccount(async () => undefined).catch(showError) : openBot())}>
            {me ? t('regSubmit') : t('openBot')}
          </Button>
        </div>
        <MadeBy open={openLink} />
      </>
    )
  }

  return (
    <div className="flex flex-col gap-4 px-4 pt-4">
      <div className="flex items-center gap-4">
        {me.photo_url ? (
          <img src={me.photo_url} alt="" className="size-16 rounded-full object-cover" />
        ) : (
          <span className="grid size-16 place-items-center rounded-full bg-brand-soft text-2xl font-semibold text-brand">{me.full_name.charAt(0).toUpperCase()}</span>
        )}
        <div className="min-w-0">
          <p className="truncate text-[22px] leading-7 font-medium">{me.full_name}</p>
          {me.username && <p className="text-sm text-muted">@{me.username}</p>}
        </div>
      </div>

      <div className="flex flex-col rounded-3xl bg-fill px-4 py-1">
        <Line icon={Phone} label={t('phone')}>{formatPhone(me.phone ?? '')}</Line>
        <Line icon={Phone} label={t('phone2')}>{me.phone2 ? formatPhone(me.phone2) : t('notSet')}</Line>
        <Line icon={MapPin} label={t('address')}>
          {me.location ? <button type="button" onClick={() => openLink(mapLink(me.location!))} className="font-medium text-brand">{t('showOnMap')}</button> : t('notSet')}
        </Line>
        <button type="button" onClick={() => setEditing(true)} className="flex h-12 items-center justify-center gap-2 text-sm font-semibold text-brand">
          <PenLine className="size-4" />
          {t('editProfile')}
        </button>
      </div>

      <nav className="flex flex-col rounded-3xl bg-fill px-4 py-1">
        <MenuLink to="/orders" icon={Package} label={t('ordersTitle')} />
        <MenuLink to="/favorites" icon={Heart} label={t('favoritesTitle')} />
        <button type="button" onClick={() => clearSearches.mutate(undefined, { onSuccess: () => toast(t('searchesCleared')) })} className="flex h-14 items-center gap-3 text-left">
          <History className="size-5 text-muted" />
          {t('clearSearches')}
        </button>
      </nav>

      <div className="flex flex-col gap-3 rounded-3xl bg-brand-soft p-4 text-sm">
        <p className="flex items-center gap-3"><Truck className="size-5 shrink-0 text-brand" />{t('deliveryArea')}</p>
        <p className="flex items-center gap-3"><Wallet className="size-5 shrink-0 text-brand" />{t('aboutPaymentText')}</p>
      </div>
      <MadeBy open={openLink} />
      <AccountSheet open={editing} mode="edit" onDone={() => setEditing(false)} onClose={() => setEditing(false)} />
    </div>
  )
}

function Line({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="flex h-14 items-center gap-3">
      <Icon className="size-5 shrink-0 text-muted" />
      <span className="flex-1 text-sm text-muted">{label}</span>
      <span className="text-right text-sm">{children}</span>
    </div>
  )
}

function MenuLink({ to, icon: Icon, label }: { to: string; icon: LucideIcon; label: string }) {
  return (
    <Link to={to} className="flex h-14 items-center gap-3">
      <Icon className="size-5 text-muted" />
      <span className="flex-1">{label}</span>
      <ChevronRight className="size-5 text-muted" />
    </Link>
  )
}
