import { Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import type { ProductCard as Card } from '@shared/types'
import { useQuickAdd } from '../api/shop'
import { t } from '../i18n'
import { Discount, Img, NewBadge, Price, Rating } from './ui'

/** A product as on mcosmetic.uz: a white 24 px card, badges in the corner, name, rating, price and a round "+".
 *  `glass` is the small see-through card used over a collection's picture. The whole card opens the product. */
export default function ProductCard({ p, glass = false }: { p: Card; glass?: boolean }) {
  const quickAdd = useQuickAdd()
  const navigate = useNavigate()
  /* a product with colours needs one picked first, on its page */
  const add = () => (p.variants_count > 1 ? navigate(`/product/${p.id}`) : quickAdd(p))
  const badges = (
    <div className="absolute top-3 left-3 flex flex-col items-start gap-1">
      {p.is_new && <NewBadge />}
      {p.discount_percent > 0 && <Discount percent={p.discount_percent} />}
    </div>
  )
  const name = (
    <Link to={`/product/${p.id}`} className={`line-clamp-2 leading-4 font-medium after:absolute after:inset-0 ${glass ? 'text-xs' : 'text-sm'}`}>
      {p.name}
    </Link>
  )

  if (glass) {
    return (
      <article className="relative flex w-[132px] shrink-0 snap-start flex-col text-white">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-white/25 backdrop-blur-sm">
          <Img src={p.image} alt={p.name} className="size-full object-contain p-2" />
          {badges}
          {p.in_stock && (
            <button type="button" aria-label={t('addToCart')} onClick={add} className="absolute right-2 bottom-2 z-10 grid size-7 place-items-center rounded-full bg-white text-brand shadow">
              <Plus className="size-4" />
            </button>
          )}
        </div>
        <div className="mt-2">{name}</div>
        <div className="mt-1.5">
          <Price price={p.price} old={p.old_price} light />
        </div>
      </article>
    )
  }

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-edge bg-elevated">
      <div className="relative aspect-square">
        <Img src={p.image} alt={p.name} className={`size-full object-contain py-3 ${p.in_stock ? '' : 'opacity-40'}`} />
        {badges}
        {p.variants_count > 1 && (
          <span className="absolute right-3 bottom-2 rounded-full bg-fill px-2 py-0.5 text-[10px] font-medium">{t('colorsCount', { n: p.variants_count })}</span>
        )}
        {!p.in_stock && <span className="absolute inset-x-3 bottom-2 rounded-full bg-ink/75 py-1 text-center text-xs font-medium text-bg">{t('soldOut')}</span>}
      </div>
      <div className="flex flex-1 flex-col px-3 pb-3">
        {name}
        <div className="mt-1 flex min-w-0 items-center gap-1 text-xs font-medium text-muted">
          {p.rating_count > 0 && <><Rating avg={p.rating_avg} count={p.rating_count} /><span>•</span></>}
          <span className="truncate">{p.brand.name}</span>
        </div>
        <div className="mt-auto flex items-end justify-between gap-1 pt-2">
          <Price price={p.price} old={p.old_price} />
          {p.in_stock && (
            <button type="button" aria-label={t('addToCart')} onClick={add} className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full border border-line transition active:scale-90">
              <Plus className="size-5" strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
