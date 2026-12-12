import { useQuery } from '@tanstack/react-query'
import { ClipboardList } from 'lucide-react'
import { Link } from 'react-router'
import { api } from '@shared/api'
import { tashkentDay } from '@shared/format'
import OrdersTable from '../components/OrdersTable'
import SalesChart from '../components/SalesChart'
import { Card, Empty, Loading, PageTitle } from '../components/ui'
import { useStaff } from '../lib/auth'
import { usePage } from '../lib/client'
import { sum } from '../lib/labels'
import type { AdminOrder, Dashboard as Counts, SalesReport } from '../types'

/** Today at a glance: orders waiting for each step (each opens its list), today's orders and revenue, the
 *  newest orders, and — for the admin — revenue by day for the last 30 days. */
export default function Dashboard() {
  const admin = useStaff()?.role === 'admin'
  const counts = useQuery({ queryKey: ['dashboard'], queryFn: () => api<Counts>('/admin/dashboard'), refetchInterval: 30_000 })
  const latest = usePage<AdminOrder>('orders', '/admin/orders', {}, 0, { refetchInterval: 30_000 })
  const sales = useQuery({
    queryKey: ['reports', 'sales', 30],
    queryFn: () => api<SalesReport>('/admin/reports/sales', { query: { from: tashkentDay(-29), to: tashkentDay() } }),
    enabled: admin,
  })
  const c = counts.data

  const tiles: { label: string; value: string; to?: string; accent?: boolean }[] = c
    ? [
        { label: 'Yangi buyurtmalar', value: String(c.new_orders), to: '/orders?status=new', accent: c.new_orders > 0 },
        { label: 'Tasdiqlangan', value: String(c.confirmed), to: '/orders?status=confirmed' },
        { label: 'Yoʻlda', value: String(c.delivering), to: '/orders?status=delivering' },
        { label: 'Bugungi buyurtmalar', value: String(c.today_orders) },
        { label: 'Bugungi tushum', value: sum(c.today_revenue) },
      ]
    : []

  return (
    <>
      <PageTitle title="Bosh sahifa" />
      {counts.isPending ? <Loading /> : (
        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
          {tiles.map(tile => {
            const body = (
              <>
                <p className="text-sm text-muted">{tile.label}</p>
                <p className={`mt-1 text-2xl font-semibold ${tile.accent ? 'text-brand' : ''}`}>{tile.value}</p>
              </>
            )
            const className = `rounded-3xl border bg-elevated p-4 transition last:col-span-2 md:last:col-span-1 ${tile.accent ? 'border-brand' : 'border-edge'} ${tile.to ? 'hover:border-brand' : ''}`
            return tile.to ? <Link key={tile.label} to={tile.to} className={className}>{body}</Link> : <div key={tile.label} className={className}>{body}</div>
          })}
        </div>
      )}

      {admin && (
        <Card title="Tushum, oxirgi 30 kun" className="mb-6"
          actions={sales.data && <span className="text-sm text-muted">Jami: <b className="text-ink">{sum(sales.data.revenue)}</b> · yetkazilgan: {sales.data.delivered}</span>}>
          {sales.data ? <SalesChart days={sales.data.days} /> : <Loading />}
        </Card>
      )}

      <Card title="Soʻnggi buyurtmalar" actions={<Link to="/orders" className="text-sm font-semibold text-brand">Hammasi</Link>}>
        {latest.isPending ? <Loading /> : latest.data?.items.length ? <OrdersTable orders={latest.data.items.slice(0, 8)} /> : <Empty icon={ClipboardList} text="Hali buyurtma yoʻq" />}
      </Card>
    </>
  )
}
