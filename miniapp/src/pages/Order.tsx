import { CircleCheck } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router'
import { formatPhone } from '@shared/format'
import { useCancelOrder, useOrder } from '../api/shop'
import { Card, LineItem, MapPreview, Row, StatusBadge, StatusSteps, Totals } from '../components/OrderParts'
import PageHeader from '../components/PageHeader'
import { Button, ErrorBlock, Skeleton } from '../components/ui'
import { money, t } from '../i18n'
import { confirmDialog } from '../lib/telegram'

/** One order: its way so far, items, totals (and how it was paid), recipient and address. A new order can be
 *  cancelled by the customer; later steps are the operator's. The bot also writes on every change. */
export default function Order() {
  const id = Number(useParams().id)
  const created = (useLocation().state as { created?: boolean } | null)?.created
  const { data: order, isPending, isError, refetch } = useOrder(id)
  const cancel = useCancelOrder(id)
  const header = <PageHeader title={t('orderNo', { id })} />

  if (isPending) return <>{header}<div className="flex flex-col gap-2 px-4">{[1, 2, 3].map(i => <Skeleton key={i} className="h-32" />)}</div></>
  if (isError || !order) return <>{header}<ErrorBlock onRetry={refetch} /></>

  const count = order.items.reduce((n, i) => n + i.quantity, 0)
  const askCancel = async () => {
    if (await confirmDialog(t('confirmCancel'))) cancel.mutate()
  }

  return (
    <div>
      {header}
      <div className="flex flex-col gap-3 px-4">
        {created && order.status === 'new' && (
          <div className="flex gap-3 rounded-3xl bg-ok-soft p-4">
            <CircleCheck className="size-6 shrink-0 text-ok" />
            <div>
              <p className="font-semibold">{t('orderCreated')}</p>
              <p className="mt-0.5 text-sm text-muted">{t('orderCreatedHint')}</p>
            </div>
          </div>
        )}

        <Card title={t('orderStatus')} action={<StatusBadge status={order.status} />}>
          <StatusSteps order={order} />
          {order.cancel_reason && <p className="-mt-2 text-sm text-danger">{t('cancelReason', { reason: order.cancel_reason })}</p>}
        </Card>
        <Card title={t('products')}>
          {order.items.map(i => (
            <Link key={i.variant_id} to={`/product/${i.product_id}`}>
              <LineItem image={i.image} name={i.product_name} color={i.color} quantity={i.quantity} price={i.price} />
            </Link>
          ))}
        </Card>
        <Card title={t('recipient')}>
          <div>
            <p className="font-medium">{order.full_name}</p>
            <p className="text-sm text-muted">{[order.phone, order.phone2].flatMap(p => (p ? [formatPhone(p)] : [])).join(' · ')}</p>
          </div>
        </Card>
        {order.location && <Card title={t('address')}><MapPreview place={order.location} /></Card>}
        {order.comment && <Card title={t('comment')}><p className="text-sm whitespace-pre-line">{order.comment}</p></Card>}

        <div className="px-1 pt-3">
          <Totals count={count} itemsTotal={order.items_total} discount={order.discount} total={order.total}>
            {order.payment_method && (
              <Row label={order.payment_method === 'cash' ? t('paidCash') : t('paidCard')} value={money(order.paid_amount ?? order.total)} tone="text-ok" />
            )}
          </Totals>
        </div>
        {order.status === 'new' && <Button kind="danger" className="mt-3" loading={cancel.isPending} onClick={askCancel}>{t('cancelOrder')}</Button>}
      </div>
    </div>
  )
}
