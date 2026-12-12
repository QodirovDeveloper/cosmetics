import { House, MapPin, ShoppingCart, UserRound, Wallet } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { formatPhone, formatTime } from '@shared/format'
import { useCart, useCreateOrder } from '../api/shop'
import { useMe } from '../api/user'
import AccountSheet from '../components/AccountSheet'
import BottomBar from '../components/BottomBar'
import { Card, LineItem, MapPreview, Totals } from '../components/OrderParts'
import PageHeader from '../components/PageHeader'
import { areaClass, Button, Empty, Skeleton, Spinner } from '../components/ui'
import { t } from '../i18n'
import { withAccount } from '../lib/session'
import { haptic, openBot, tg } from '../lib/telegram'
import { showError } from '../lib/toast'

/* The order form (FRONTEND.md, task 7). "Where to deliver?": the registered address, or a new place sent through
   the bot — the app opens t.me/<bot>?start=location and asks GET /me every 2 s until delivery_location changes.
   If Telegram closed the app meanwhile, the bot's "Buyurtmaga qaytish" button brings the user back here. */
export default function Checkout() {
  const navigate = useNavigate()
  /* undefined: not waiting; otherwise the sent_at the bot had before a new place was asked for */
  const [waitFrom, setWaitFrom] = useState<string | null>()
  const waiting = waitFrom !== undefined
  const { data: me } = useMe(waiting ? 2000 : false)
  const cart = useCart(!!me?.is_registered)
  const create = useCreateOrder()
  const [choice, setChoice] = useState<'saved' | 'new'>()
  const [comment, setComment] = useState('')
  const [editing, setEditing] = useState(false)
  const sent = me?.delivery_location ?? null
  const address = choice ?? (sent ? 'new' : 'saved')

  useEffect(() => {
    if (!waiting || !sent || sent.sent_at === waitFrom) return
    setWaitFrom(undefined)
    setChoice('new')
    haptic('success')
  }, [waiting, sent, waitFrom])

  if (!tg) return <Shell><Empty icon={ShoppingCart} title={t('openInTelegram')}><Button className="w-full" onClick={() => openBot()}>{t('openBot')}</Button></Empty></Shell>
  if (!me || (me.is_registered && cart.isPending)) {
    return <Shell><div className="flex flex-col gap-3 px-4">{[1, 2, 3].map(i => <Skeleton key={i} className="h-28" />)}</div></Shell>
  }
  if (!me.is_registered) {
    return (
      <Shell>
        <Empty icon={UserRound} title={t('registerCta')} text={t('registerCtaHint')}>
          <Button className="w-full" onClick={() => withAccount(async () => undefined).catch(showError)}>{t('regSubmit')}</Button>
        </Empty>
      </Shell>
    )
  }
  const lines = cart.data?.items.filter(l => l.is_selected && l.available_qty > 0) ?? []
  if (!cart.data || !lines.length) {
    return <Shell><Empty icon={ShoppingCart} title={t('nothingSelected')}><Button className="w-full" onClick={() => navigate('/cart', { replace: true })}>{t('tabCart')}</Button></Empty></Shell>
  }
  const { summary } = cart.data

  const askNewPlace = () => {
    setWaitFrom(sent?.sent_at ?? null)
    openBot('location')
  }
  const submit = () =>
    create.mutate(
      { comment: comment.trim() || null, new_location: address === 'new' },
      { onSuccess: order => navigate(`/orders/${order.id}`, { replace: true, state: { created: true } }) },
    )

  return (
    <Shell
      bar={
        <Button size="lg" className="flex-1 px-3" loading={create.isPending} disabled={address === 'new' && !sent} onClick={submit}>
          {t('placeOrder')}
        </Button>
      }
    >
      <div className="flex flex-col gap-3 px-4">
        <Card title={t('recipient')} action={<button type="button" onClick={() => setEditing(true)} className="text-sm font-semibold text-brand">{t('edit')}</button>}>
          <div>
            <p className="font-medium">{me.full_name}</p>
            <p className="text-sm text-muted">{[me.phone, me.phone2].flatMap(p => (p ? [formatPhone(p)] : [])).join(' · ')}</p>
          </div>
        </Card>

        <Card title={t('whereDeliver')}>
          <Choice on={address === 'saved'} icon={<House className="size-5" />} title={t('savedAddress')} onClick={() => setChoice('saved')} />
          {address === 'saved' && me.location && <MapPreview place={me.location} />}
          <Choice
            on={address === 'new'}
            icon={<MapPin className="size-5" />}
            title={t('newAddress')}
            text={sent ? t('newAddressSent', { time: formatTime(sent.sent_at) }) : t('newAddressHint')}
            onClick={() => (sent ? setChoice('new') : askNewPlace())}
          />
          {address === 'new' && sent && (
            <>
              <MapPreview place={sent} />
              <button type="button" onClick={askNewPlace} className="self-start text-sm font-medium text-brand">{t('sendAnother')}</button>
            </>
          )}
          {waiting && <p className="flex items-center gap-2 text-sm text-muted"><Spinner className="size-4" />{t('waitingLocation')}</p>}
        </Card>

        <Card title={t('comment')}>
          <textarea value={comment} onChange={e => setComment(e.target.value)} rows={2} maxLength={500} placeholder={t('commentPlaceholder')} className={`${areaClass} bg-elevated`} />
        </Card>
        <Card title={t('payment')}>
          <p className="flex items-center gap-3 text-sm"><Wallet className="size-5 shrink-0 text-brand" />{t('paymentText')}</p>
        </Card>
        <Card title={t('products')}>
          {lines.map(l => <LineItem key={l.variant_id} image={l.image} name={l.name} color={l.color} quantity={l.quantity} price={l.price} />)}
        </Card>
        <div className="px-1 pt-3">
          <Totals count={summary.selected_qty} itemsTotal={summary.items_total} discount={summary.discount} total={summary.total} />
        </div>
      </div>
      <AccountSheet open={editing} mode="edit" onDone={() => setEditing(false)} onClose={() => setEditing(false)} />
    </Shell>
  )
}

const Shell = ({ children, bar }: { children: ReactNode; bar?: ReactNode }) => (
  <div>
    <PageHeader title={t('checkoutTitle')} />
    {children}
    <BottomBar>{bar}</BottomBar>
  </div>
)

function Choice({ on, icon, title, text, onClick }: { on: boolean; icon: ReactNode; title: string; text?: string; onClick: () => void }) {
  return (
    <button type="button" role="radio" aria-checked={on} onClick={onClick}
      className={`flex items-center gap-3 rounded-2xl border bg-elevated p-3 text-left transition ${on ? 'border-brand' : 'border-transparent'}`}>
      <span className={`grid size-10 shrink-0 place-items-center rounded-full ${on ? 'bg-brand text-white' : 'bg-fill text-muted'}`}>{icon}</span>
      <span className="flex min-w-0 flex-col">
        <span className="text-sm font-medium">{title}</span>
        {text && <span className="text-xs text-muted">{text}</span>}
      </span>
    </button>
  )
}
