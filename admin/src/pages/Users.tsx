import { Users as UsersIcon } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router'
import { formatPhone } from '@shared/format'
import { Badge, Card, Empty, Loading, PageTitle, Pagination, SearchInput, Table, TD } from '../components/ui'
import { usePage } from '../lib/client'
import { sum } from '../lib/labels'
import type { Customer } from '../types'

/** Customers (FRONTEND.md, task 11): search by name, phone or username; a row opens the customer. */
export default function Users() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const page = Number(params.get('page') ?? 0)
  const list = usePage<Customer>('users', '/admin/users', { q: q || undefined }, page)

  return (
    <>
      <PageTitle title="Mijozlar" />
      <Card>
        <div className="mb-4 max-w-md">
          <SearchInput value={q} onChange={value => setParams(value ? { q: value } : {}, { replace: true })} placeholder="Ism, telefon yoki username" />
        </div>
        {list.isPending ? <Loading /> : !list.data?.items.length ? <Empty icon={UsersIcon} text="Mijoz topilmadi" /> : (
          <Table head={['Mijoz', 'Telefon', 'Holat', 'Buyurtmalar', 'Yetkazilgan summa']}>
            {list.data.items.map(u => (
              <tr key={u.id} onClick={() => navigate(`/users/${u.id}`)} className="cursor-pointer">
                <td className={TD}>
                  <p className="font-medium">{u.full_name}</p>
                  {u.username && <p className="text-xs text-muted">@{u.username}</p>}
                </td>
                <td className={`${TD} whitespace-nowrap`}>{u.phone ? formatPhone(u.phone) : '—'}</td>
                <td className={TD}>
                  {u.is_blocked ? <Badge tone="bg-danger-soft text-danger">Bloklangan</Badge> : u.is_registered ? <Badge tone="bg-ok-soft text-ok">Roʻyxatdan oʻtgan</Badge> : <Badge tone="bg-fill text-muted">Mehmon</Badge>}
                </td>
                <td className={TD}>{u.orders_count}</td>
                <td className={`${TD} whitespace-nowrap`}>{sum(u.delivered_total)}</td>
              </tr>
            ))}
          </Table>
        )}
        <Pagination page={page} total={list.data?.total ?? 0} onPage={p => setParams(prev => { const n = new URLSearchParams(prev); if (p) n.set('page', String(p)); else n.delete('page'); return n })} />
      </Card>
    </>
  )
}
