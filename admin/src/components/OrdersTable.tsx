import { Link, useNavigate } from 'react-router'
import { formatDate, formatPhone } from '@shared/format'
import type { OrderStatus } from '@shared/types'
import { STATUS, sum } from '../lib/labels'
import type { AdminOrder } from '../types'
import { Badge, Table, TD } from './ui'

export const StatusBadge = ({ status }: { status: OrderStatus }) => <Badge tone={STATUS[status].tone}>{STATUS[status].label}</Badge>

const pieces = (o: AdminOrder) => o.items.reduce((n, i) => n + i.quantity, 0)

/** Orders (orders page, a customer's page, the dashboard): a table on a wide screen, cards on a phone; each opens the order. */
export default function OrdersTable({ orders }: { orders: AdminOrder[] }) {
  const navigate = useNavigate()
  return (
    <>
      <ul className="-mx-5 divide-y divide-edge md:hidden">
        {orders.map(o => (
          <li key={o.id}>
            <Link to={`/orders/${o.id}`} className="flex flex-col gap-1 px-5 py-3 active:bg-fill/60">
              <span className="flex items-center justify-between gap-2">
                <span className="font-semibold text-brand">#{o.id}</span>
                <StatusBadge status={o.status} />
              </span>
              <span className="flex items-center justify-between gap-3 text-sm">
                <span className="min-w-0 truncate font-medium">{o.full_name}</span>
                <span className="font-semibold whitespace-nowrap">{sum(o.total)}</span>
              </span>
              <span className="text-xs text-muted">
                {formatDate(o.created_at)} · {pieces(o)} ta · {formatPhone(o.phone)}{o.courier_name ? ` · ${o.courier_name}` : ''}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="hidden md:block">
        <Table head={['№', 'Sana', 'Mijoz', 'Mahsulot', 'Jami', 'Holat', 'Kuryer']}>
          {orders.map(o => (
            <tr key={o.id} onClick={() => navigate(`/orders/${o.id}`)} className="cursor-pointer">
              <td className={TD}><Link to={`/orders/${o.id}`} onClick={e => e.stopPropagation()} className="font-semibold text-brand">#{o.id}</Link></td>
              <td className={`${TD} whitespace-nowrap text-muted`}>{formatDate(o.created_at)}</td>
              <td className={TD}>
                <p className="font-medium">{o.full_name}</p>
                <p className="text-xs whitespace-nowrap text-muted">{formatPhone(o.phone)}</p>
              </td>
              <td className={`${TD} whitespace-nowrap`}>{pieces(o)} ta</td>
              <td className={`${TD} font-semibold whitespace-nowrap`}>{sum(o.total)}</td>
              <td className={TD}><StatusBadge status={o.status} /></td>
              <td className={`${TD} text-muted`}>{o.courier_name ?? '—'}</td>
            </tr>
          ))}
        </Table>
      </div>
    </>
  )
}
