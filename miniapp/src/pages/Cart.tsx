import { ShoppingCart, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import type { CartLine } from '@shared/types'
import { useProducts } from '../api/catalog'
import { useCart, useRemoveLines, useSelectAll, useSelectLine, useSetQty } from '../api/shop'
import { useMe } from '../api/user'
import BottomBar from '../components/BottomBar'
import { Totals } from '../components/OrderParts'
import PageHeader from '../components/PageHeader'
import ProductCard from '../components/ProductCard'
import { Button, Checkbox, Empty, ErrorBlock, Img, Skeleton, Stepper } from '../components/ui'
import { money, t } from '../i18n'
import { openBot, tg } from '../lib/telegram'

/** The server-side cart, as mcosmetic's: one line per colour, ticks choose what goes into the order, the sum,
 *  products to add, and back + "Rasmiylashtirish" at the bottom. Prices are always the current ones. */
export default function Cart() {
  const navigate = useNavigate()
  const { data: me } = useMe()
  const registered = !!me?.is_registered
  const cart = useCart(registered)
  const setQty = useSetQty()
  const selectLine = useSelectLine()
  const selectAll = useSelectAll()
  const remove = useRemoveLines()
  const busy = setQty.isPending || selectLine.isPending || selectAll.isPending || remove.isPending

  const items = cart.data?.items ?? []
  const selected = items.filter(i => i.is_selected)
  const allSelected = items.length > 0 && selected.length === items.length

  if (!tg || !cart.data || !items.length) {
    return (
      <div>
        <PageHeader title={t('tabCart')} />
        {!tg ? (
          <Empty icon={ShoppingCart} title={t('cartEmpty')} text={t('openInTelegram')}><Button className="w-full" onClick={() => openBot()}>{t('openBot')}</Button></Empty>
        ) : registered && cart.isPending ? (
          <div className="flex flex-col gap-3 px-4">{[1, 2].map(i => <Skeleton key={i} className="h-24" />)}</div>
        ) : cart.isError ? (
          <ErrorBlock onRetry={cart.refetch} />
        ) : (
          <Empty icon={ShoppingCart} title={t('cartEmpty')}><Button className="w-full" onClick={() => navigate('/')}>{t('goShopping')}</Button></Empty>
        )}
        <BottomBar />
      </div>
    )
  }
  const { summary } = cart.data

  return (
    <div>
      <PageHeader title={t('tabCart')} />
      <div className="flex items-center justify-between gap-3 px-4 pb-2">
        <button type="button" disabled={busy || !selected.length} onClick={() => remove.mutate(selected.map(i => i.variant_id))} className="flex items-center gap-2 text-sm whitespace-nowrap text-muted disabled:opacity-50">
          <X className="size-4" />
          {t('deleteSelected', { n: selected.length })}
        </button>
        <span className="flex items-center gap-2.5 text-sm whitespace-nowrap text-muted">
          {t('selectAll')}
          <Checkbox on={allSelected} label={t('selectAll')} disabled={busy} onToggle={() => selectAll.mutate(!allSelected)} />
        </span>
      </div>
      <ul className="flex flex-col px-4">
        {items.map(line => (
          <CartRow key={line.variant_id} line={line} busy={busy}
            onSelect={() => selectLine.mutate({ variantId: line.variant_id, selected: !line.is_selected })}
            onQty={quantity => setQty.mutate({ variantId: line.variant_id, quantity })} />
        ))}
      </ul>
      <div className="px-4 pt-6">
        <Totals count={summary.selected_qty} itemsTotal={summary.items_total} discount={summary.discount} total={summary.total}>
          <p className="text-xs text-muted">{t('paymentText')}</p>
        </Totals>
      </div>
      <MayLike />
      <BottomBar>
        <Button size="lg" className="flex-1 px-3" disabled={!summary.selected_qty || busy} onClick={() => navigate('/checkout')}>
          {t('checkout')}
        </Button>
      </BottomBar>
    </div>
  )
}

function CartRow({ line, busy, onSelect, onQty }: { line: CartLine; busy: boolean; onSelect: () => void; onQty: (quantity: number) => void }) {
  const soldOut = line.available_qty === 0
  const off = line.old_price ? Math.floor(((line.old_price - line.price) * 100) / line.old_price) : 0
  return (
    <li className="flex gap-3 py-3">
      <Link to={`/product/${line.product_id}`} className="grid size-[72px] shrink-0 place-items-center overflow-hidden rounded-2xl bg-fill">
        <Img src={line.image} alt={line.name} className={`size-[54px] object-contain ${soldOut ? 'opacity-40' : ''}`} />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start gap-3">
          <Link to={`/product/${line.product_id}`} className="line-clamp-2 flex-1 text-xs leading-4 font-medium">
            {line.name}{line.color && ` · ${line.color}`}
          </Link>
          <Checkbox on={line.is_selected} label={line.name} disabled={busy} onToggle={onSelect} />
        </div>
        {soldOut && <span className="text-xs font-medium text-danger">{t('unavailable')}</span>}
        <div className="mt-auto flex items-end justify-between gap-2">
          <div className="flex flex-col">
            {line.old_price && (
              <span className="text-[10px] text-muted"><span className="line-through">{money(line.old_price)}</span> <span className="text-ok">−{off}%</span></span>
            )}
            <span className="text-xs font-semibold whitespace-nowrap">{money(line.price)} {t('perItem')}</span>
          </div>
          <Stepper value={line.quantity} max={Math.min(99, line.available_qty)} busy={busy} onChange={onQty} />
        </div>
      </div>
    </li>
  )
}

/** "You may also like": the first TOP products, as mcosmetic's cart shows. */
function MayLike() {
  const top = useProducts({ sort: 'top' })
  if (!top.items.length) return null
  return (
    <section className="px-4 pt-10">
      <h2 className="mb-4 text-[22px] leading-7 font-medium">{t('youMayLike')}</h2>
      <div className="grid grid-cols-2 gap-2">{top.items.slice(0, 4).map(p => <ProductCard key={p.id} p={p} />)}</div>
    </section>
  )
}
