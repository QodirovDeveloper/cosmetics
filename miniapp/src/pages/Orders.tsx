import { ChevronRight, Package } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { formatDate } from '@shared/format'
import { useOrders } from '../api/shop'
import { useMe } from '../api/user'
import { StatusBadge } from '../components/OrderParts'
import PageHeader from '../components/PageHeader'
import { Button, Empty, ErrorBlock, LoadMore, Skeleton } from '../components/ui'
import { money, t } from '../i18n'

export default function Orders() {
  const navigate = useNavigate()
  const { data: me } = useMe()
  const list = useOrders(!!me?.is_registered)

  const body = () => {
    if (list.isPending) return <div className="flex flex-col gap-2 px-4">{[1, 2, 3].map(i => <Skeleton key={i} className="h-28" />)}</div>
    if (list.isError) return <ErrorBlock onRetry={list.refetch} />
    if (!list.items.length) {
      return <Empty icon={Package} title={t('ordersEmpty')}><Button className="w-full" onClick={() => navigate('/')}>{t('goShopping')}</Button></Empty>
    }
    return (
      <ul className="flex flex-col gap-2 px-4">
        {list.items.map(o => (
          <li key={o.id}>
            <Link to={`/orders/${o.id}`} className="flex items-center gap-3 rounded-3xl bg-fill p-4">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{t('orderNo', { id: o.id })}</span>
                  <StatusBadge status={o.status} />
                </div>
                <span className="text-xs text-muted">{formatDate(o.created_at)} · {t('pieces', { n: o.items_count })}</span>
                <span className="text-sm font-semibold">{money(o.total)}</span>
              </div>
              <ChevronRight className="size-5 shrink-0 text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div>
      <PageHeader title={t('ordersTitle')} />
      {body()}
      <div className="px-4"><LoadMore list={list} /></div>
    </div>
  )
}
