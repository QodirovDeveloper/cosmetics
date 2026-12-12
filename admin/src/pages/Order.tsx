import { useQuery } from '@tanstack/react-query'
import { MapPin, Phone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '@shared/api'
import { formatDate, formatPhone, mapLink } from '@shared/format'
import OrderActions from '../components/OrderActions'
import { StatusBadge } from '../components/OrdersTable'
import { areaClass, Button, Card, Field, inputClass, Loading, PageTitle } from '../components/ui'
import { useAction } from '../lib/client'
import { STATUS, sum } from '../lib/labels'
import type { AdminOrder } from '../types'

/** One order (/orders/:id — the Telegram group's "new order" message links here): items, the customer with call
 *  links, the map point, status buttons and the staff's own note and courier. */
export default function Order() {
  const id = Number(useParams().id)
  const { data: order, isPending, isError } = useQuery({ queryKey: ['order', id], queryFn: () => api<AdminOrder>(`/admin/orders/${id}`) })
  if (isPending) return <Loading />
  if (isError || !order) return <PageTitle title={`Buyurtma #${id} topilmadi`} />

  const steps = [
    ['Qabul qilindi', order.created_at],
    [STATUS.confirmed.label, order.confirmed_at],
    [STATUS.delivering.label, order.delivering_at],
    [STATUS.delivered.label, order.delivered_at],
    [STATUS.cancelled.label, order.cancelled_at],
  ].filter(([, at]) => at) as [string, string][]

  return (
    <>
      <PageTitle title={`Buyurtma #${order.id}`}><StatusBadge status={order.status} /></PageTitle>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-6">
          <Card title="Mahsulotlar">
            <ul className="divide-y divide-edge">
              {order.items.map(item => (
                <li key={item.variant_id} className="flex items-center gap-3 py-3">
                  {item.image ? <img src={item.image} alt="" className="size-14 rounded-xl bg-fill object-contain" /> : <span className="size-14 rounded-xl bg-fill" />}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{item.product_name}</p>
                    <p className="text-xs text-muted">{item.color ? `${item.color} · ` : ''}{item.quantity} × {sum(item.price)}</p>
                  </div>
                  <span className="text-sm font-semibold whitespace-nowrap">{sum(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-col gap-1 border-t border-edge pt-3 text-sm">
              <p className="flex justify-between text-muted"><span>Mahsulotlar</span><span>{sum(order.items_total)}</span></p>
              {order.discount > 0 && <p className="flex justify-between text-ok"><span>Chegirma</span><span>−{sum(order.discount)}</span></p>}
              <p className="flex justify-between text-lg font-semibold"><span>Jami</span><span>{sum(order.total)}</span></p>
            </div>
          </Card>
          <StaffNote order={order} />
        </div>

        {/* On a phone the status buttons and the customer come first: that is what the operator opens it for. */}
        <div className="flex flex-col gap-6 max-lg:order-first">
          <Card title="Holat">
            <OrderActions key={order.status} order={order} />
            <ol className="mt-4 flex flex-col gap-2 border-t border-edge pt-4 text-sm">
              {steps.map(([label, at]) => <li key={label} className="flex justify-between gap-3"><span>{label}</span><span className="text-muted">{formatDate(at)}</span></li>)}
            </ol>
          </Card>
          <Card title="Mijoz">
            <Link to={`/users/${order.user_id}`} className="font-semibold text-brand">{order.full_name}</Link>
            <div className="mt-2 flex flex-col gap-1.5 text-sm">
              {[order.phone, order.phone2].map(p => p && (
                <a key={p} href={`tel:${p}`} className="flex items-center gap-2"><Phone className="size-4 text-muted" />{formatPhone(p)}</a>
              ))}
            </div>
            {order.comment && <p className="mt-3 rounded-2xl bg-fill p-3 text-sm whitespace-pre-line">{order.comment}</p>}
          </Card>
          {order.location && (
            <Card title="Manzil">
              <a href={mapLink(order.location)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm font-semibold text-brand">
                <MapPin className="size-4" />Xaritada ochish
              </a>
              <p className="mt-1 text-xs text-muted">{order.location.latitude}, {order.location.longitude}</p>
            </Card>
          )}
        </div>
      </div>
    </>
  )
}

function StaffNote({ order }: { order: AdminOrder }) {
  const [note, setNote] = useState(order.staff_note ?? '')
  const [courier, setCourier] = useState(order.courier_name ?? '')
  useEffect(() => { setNote(order.staff_note ?? ''); setCourier(order.courier_name ?? '') }, [order.staff_note, order.courier_name])
  const save = useAction(
    () => api(`/admin/orders/${order.id}`, { method: 'PATCH', body: { staff_note: note.trim() || null, courier_name: courier.trim() || null } }),
    ['order', 'orders'],
    'Saqlandi',
  )
  const changed = note !== (order.staff_note ?? '') || courier !== (order.courier_name ?? '')
  return (
    <Card title="Xodimlar uchun" actions={<Button small loading={save.isPending} disabled={!changed} onClick={() => save.mutate(undefined)}>Saqlash</Button>}>
      <div className="grid gap-4 sm:grid-cols-[1fr_220px]">
        <Field label="Izoh (mijoz koʻrmaydi)"><textarea rows={3} value={note} onChange={e => setNote(e.target.value)} maxLength={1000} className={areaClass} /></Field>
        <Field label="Kuryer"><input value={courier} onChange={e => setCourier(e.target.value)} maxLength={100} className={inputClass} /></Field>
      </div>
    </Card>
  )
}
