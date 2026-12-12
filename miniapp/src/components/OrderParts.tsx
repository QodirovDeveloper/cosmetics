/* Pieces shared by the cart, checkout and order pages. */
import { Check, MapPin, X } from 'lucide-react'
import { lazy, Suspense, type ReactNode } from 'react'
import { formatDate, mapLink } from '@shared/format'
import type { LatLng, Order, OrderStatus } from '@shared/types'
import { money, t } from '../i18n'
import { openLink } from '../lib/telegram'
import { Img, Skeleton } from './ui'

const MapPicker = lazy(() => import('./MapPicker'))

export const Row = ({ label, value, tone = '' }: { label: string; value: string; tone?: string }) => (
  <div className="flex justify-between gap-4 text-sm">
    <span className="text-muted">{label}</span>
    <span className={`font-medium whitespace-nowrap ${tone}`}>{value}</span>
  </div>
)

/** Items, discount, free delivery and a large total, as mcosmetic's order sum. */
export function Totals({ count, itemsTotal, discount, total, children }:
  { count: number; itemsTotal: number; discount: number; total: number; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <Row label={t('itemsTotal', { n: count })} value={money(itemsTotal)} />
      {discount > 0 && <Row label={t('discount')} value={`−${money(discount)}`} tone="text-ok" />}
      <Row label={t('delivery')} value={t('free')} tone="text-ok" />
      <div className="flex items-end justify-between gap-4 pt-1">
        <span className="text-[22px] leading-7 font-semibold">{t('total')}</span>
        <span className="text-[22px] leading-7 font-semibold whitespace-nowrap">{money(total)}</span>
      </div>
      {children}
    </div>
  )
}

export function LineItem({ image, name, color, quantity, price }:
  { image: string | null; name: string; color: string | null; quantity: number; price: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-fill">
        <Img src={image} alt={name} className="size-full object-contain p-1" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col text-xs">
        <span className="line-clamp-2 leading-4 font-medium">{name}</span>
        {color && <span className="text-muted">{t('color')}: {color}</span>}
      </div>
      <div className="flex flex-col items-end text-xs whitespace-nowrap">
        <span className="font-semibold">{money(price * quantity)}</span>
        <span className="text-muted">{quantity} × {money(price)}</span>
      </div>
    </div>
  )
}

const BADGE: Record<OrderStatus, string> = {
  new: 'bg-gold-soft text-[#7a5410] dark:text-gold',
  confirmed: 'bg-brand-soft text-brand',
  delivering: 'bg-brand text-white',
  delivered: 'bg-ok-soft text-ok',
  cancelled: 'bg-danger-soft text-danger',
}
export const StatusBadge = ({ status }: { status: OrderStatus }) => (
  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${BADGE[status]}`}>{t(`status_${status}`)}</span>
)

const STEPS = [
  ['new', 'created_at'],
  ['confirmed', 'confirmed_at'],
  ['delivering', 'delivering_at'],
  ['delivered', 'delivered_at'],
] as const

/** The order's way: received → confirmed → on the way → delivered, with times; a cancelled order ends in red. */
export function StatusSteps({ order }: { order: Order }) {
  const cancelled = order.status === 'cancelled'
  const steps: { status: OrderStatus; at: string | null }[] = STEPS
    .map(([status, key]) => ({ status, at: order[key] }))
    .filter(step => !cancelled || step.at)
  if (cancelled) steps.push({ status: 'cancelled', at: order.cancelled_at })

  return (
    <ol className="flex flex-col">
      {steps.map((step, i) => {
        const done = !!step.at
        const isCancel = step.status === 'cancelled'
        return (
          <li key={step.status} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span className={`grid size-6 shrink-0 place-items-center rounded-full ${isCancel ? 'bg-danger text-white' : done ? 'bg-brand text-white' : 'border-2 border-line'}`}>
                {isCancel ? <X className="size-3.5" /> : done && <Check className="size-3.5" />}
              </span>
              {i < steps.length - 1 && <span className={`min-h-5 w-0.5 flex-1 ${done ? 'bg-brand' : 'bg-line'}`} />}
            </div>
            <div className="pb-4">
              <p className={`text-sm font-semibold ${done ? '' : 'text-muted'}`}>{t(`status_${step.status}`)}</p>
              {step.at && <p className="text-xs text-muted">{formatDate(step.at)}</p>}
              {step.status === 'new' && order.status === 'new' && <p className="text-xs text-muted">{t('statusNewHint')}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

/** A small map with the delivery point and a link that opens it in a maps app. */
export function MapPreview({ place }: { place: LatLng }) {
  return (
    <div className="flex flex-col gap-2">
      <Suspense fallback={<Skeleton className="h-40" />}>
        <MapPicker key={`${place.latitude},${place.longitude}`} value={place} readOnly />
      </Suspense>
      <button type="button" onClick={() => openLink(mapLink(place))} className="flex items-center gap-1.5 self-start text-sm font-medium text-brand">
        <MapPin className="size-4" />
        {t('showOnMap')}
      </button>
    </div>
  )
}

/** A titled grey block on the checkout and order pages. */
export function Card({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-3xl bg-fill p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}
