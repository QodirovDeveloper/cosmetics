import { useQuery } from '@tanstack/react-query'
import { ClipboardList, MapPin, Phone } from 'lucide-react'
import { useParams } from 'react-router'
import { api } from '@shared/api'
import { formatDate, formatPhone, mapLink } from '@shared/format'
import OrdersTable from '../components/OrdersTable'
import { Badge, Button, Card, Empty, Loading, PageTitle } from '../components/ui'
import { useAction, usePage } from '../lib/client'
import { sum } from '../lib/labels'
import type { AdminOrder, Customer } from '../types'

/** One customer: contacts, registration, totals, block/unblock (a blocked customer gets 403 user_blocked in the
 *  Mini App) and their orders, found by phone number. */
export default function User() {
  const id = Number(useParams().id)
  const { data: user, isPending } = useQuery({ queryKey: ['user', id], queryFn: () => api<Customer>(`/admin/users/${id}`) })
  const orders = usePage<AdminOrder>('orders', '/admin/orders', { q: user?.phone ?? undefined }, 0, { enabled: !!user?.phone })
  const block = useAction(
    (blocked: boolean) => api<Customer>(`/admin/users/${id}/${blocked ? 'block' : 'unblock'}`, { body: {} }),
    ['user', 'users'],
    'Saqlandi',
  )
  if (isPending) return <Loading />
  if (!user) return <PageTitle title="Mijoz topilmadi" />

  const toggle = () => {
    const blocking = !user.is_blocked
    if (window.confirm(blocking ? `${user.full_name} bloklansinmi? U doʻkondan foydalana olmaydi.` : `${user.full_name} blokdan chiqarilsinmi?`)) block.mutate(blocking)
  }

  return (
    <>
      <PageTitle title={user.full_name}>
        {user.is_blocked && <Badge tone="bg-danger-soft text-danger">Bloklangan</Badge>}
        <Button kind={user.is_blocked ? 'outline' : 'danger'} loading={block.isPending} onClick={toggle}>{user.is_blocked ? 'Blokdan chiqarish' : 'Bloklash'}</Button>
      </PageTitle>
      <div className="mb-6 grid gap-6 md:grid-cols-2">
        <Card title="Maʼlumotlar">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="text-muted">Telegram</dt><dd>{user.username ? `@${user.username}` : '—'} · ID {user.telegram_id}</dd>
            <dt className="text-muted">Telefon</dt>
            <dd className="flex flex-col gap-1">
              {[user.phone, user.phone2].map(p => p && <a key={p} href={`tel:${p}`} className="flex items-center gap-1.5"><Phone className="size-3.5 text-muted" />{formatPhone(p)}</a>)}
              {!user.phone && '—'}
            </dd>
            <dt className="text-muted">Manzil</dt>
            <dd>{user.location ? <a href={mapLink(user.location)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-brand"><MapPin className="size-3.5" />Xaritada</a> : '—'}</dd>
            <dt className="text-muted">Qoʻshilgan</dt><dd>{formatDate(user.created_at)}</dd>
            <dt className="text-muted">Roʻyxat</dt><dd>{user.is_registered ? 'Roʻyxatdan oʻtgan' : 'Oʻtmagan (faqat koʻrgan)'}</dd>
          </dl>
        </Card>
        <Card title="Xaridlar">
          <p className="text-3xl font-semibold">{sum(user.delivered_total)}</p>
          <p className="mt-1 text-sm text-muted">yetkazilgan · jami buyurtmalar: {user.orders_count}</p>
        </Card>
      </div>
      <Card title="Buyurtmalari">
        {!user.phone ? <Empty icon={ClipboardList} text="Telefon raqami yoʻq — buyurtmasi ham yoʻq" /> : orders.isPending ? <Loading /> : orders.data?.items.length ? <OrdersTable orders={orders.data.items} /> : <Empty icon={ClipboardList} text="Buyurtma yoʻq" />}
      </Card>
    </>
  )
}
