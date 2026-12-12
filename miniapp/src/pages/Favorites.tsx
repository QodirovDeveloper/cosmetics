import { BellRing, Heart, Plus, ShoppingBag, ShoppingCart } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { formatDate } from '@shared/format'
import { useLikes } from '../api/catalog'
import { usePurchased } from '../api/shop'
import { useMe } from '../api/user'
import PageHeader from '../components/PageHeader'
import { ProductGrid } from '../components/ProductGrid'
import { Button, Empty, Img, LoadMore, Skeleton, Tabs } from '../components/ui'
import { t } from '../i18n'
import { openBot, tg } from '../lib/telegram'

type Tab = 'saved' | 'bought' | 'waiting'
const TABS: Tab[] = ['saved', 'bought', 'waiting']

/** mcosmetic's "favourite products" with three tabs: liked products; products from delivered orders; and liked
 *  products that are sold out — the bot writes to the customer when one of them is back in stock. */
export default function Favorites() {
  const [params, setParams] = useSearchParams()
  const tab = TABS.find(x => x === params.get('tab')) ?? 'saved'
  const { data: me } = useMe()
  const registered = !!me?.is_registered
  const likes = useLikes(registered)
  const waiting = likes.items.filter(p => !p.in_stock)
  const labels: [Tab, string][] = [['saved', t('favTabSaved')], ['bought', t('favTabBought')], ['waiting', t('favTabWaiting')]]

  const saved = <Empty icon={Heart} title={t('favoritesEmpty')} text={`${t('favoritesEmptyHint')} ♥`} />
  /* while more liked products may be sold out, keep reading pages instead of saying "empty" */
  const noWaiting = likes.hasNextPage ? <LoadMore list={likes} /> : <Empty icon={ShoppingBag} title={t('waitingEmpty')} text={t('waitingHint')} />

  return (
    <div>
      <PageHeader title={t('favoritesTitle')} />
      <Tabs value={tab} items={labels} onChange={next => setParams(next === 'saved' ? {} : { tab: next }, { replace: true })} />
      <div className="pt-4">
        {!tg ? (
          <Empty icon={Heart} title={t('favoritesEmpty')} text={t('openInTelegram')}><Button className="w-full" onClick={() => openBot()}>{t('openBot')}</Button></Empty>
        ) : tab === 'saved' ? (
          registered ? <ProductGrid list={likes} empty={saved} /> : saved
        ) : tab === 'waiting' ? (
          registered ? (
            <>
              {waiting.length > 0 && <p className="flex items-center gap-2 px-4 pb-3 text-xs text-muted"><BellRing className="size-4 shrink-0 text-brand" />{t('waitingHint')}</p>}
              <ProductGrid list={{ ...likes, items: waiting }} empty={noWaiting} />
            </>
          ) : noWaiting
        ) : (
          <Bought registered={registered} />
        )}
      </div>
    </div>
  )
}

function Bought({ registered }: { registered: boolean }) {
  const { items, isPending } = usePurchased(registered)
  if (isPending) return <div className="flex flex-col gap-2 px-4">{[1, 2].map(i => <Skeleton key={i} className="h-24" />)}</div>
  if (!items.length) return <Empty icon={ShoppingCart} title={t('boughtEmpty')} />
  return (
    <ul className="flex flex-col gap-2 px-4">
      {items.map(item => (
        <li key={item.product_id}>
          <Link to={`/product/${item.product_id}`} className="flex items-center gap-3 rounded-3xl border border-edge p-3">
            <span className="grid size-[72px] shrink-0 place-items-center overflow-hidden rounded-2xl bg-fill">
              <Img src={item.image} alt={item.product_name} className="size-[54px] object-contain" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="line-clamp-2 text-sm leading-4 font-medium">{item.product_name}</span>
              {item.color && <span className="text-xs text-muted">{t('color')}: {item.color}</span>}
              <span className="text-xs text-muted">{t('lastBought', { date: formatDate(item.bought_at, false) })}</span>
            </span>
            <span className="grid size-10 shrink-0 place-items-center rounded-full border border-line"><Plus className="size-5" strokeWidth={1.5} /></span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
