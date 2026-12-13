import { Heart, Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import type { ProductCard as Card } from '@shared/types'
import { useLike } from '../api/catalog'
import { useCart, useQuickAdd, useSetQty } from '../api/shop'
import { useMe } from '../api/user'
import { t } from '../i18n'
import { Discount, Img, NewBadge, Price, Rating, Stepper } from './ui'

/** A product as on mcosmetic.uz: a white 24 px card, badges and a heart in the corners, name, rating, price and a
 *  round "+". Once it is in the cart the price row turns into a "− 1 +" stepper and the picture gets a pink back.
 *  `glass` is the small see-through card used over a collection's picture. The whole card opens the product. */
export default function ProductCard({ p, glass = false }: { p: Card; glass?: boolean }) {
  const quickAdd = useQuickAdd()
  const setQty = useSetQty()
  const like = useLike()
  const navigate = useNavigate()
  const { data: me } = useMe()
  const { data: cart } = useCart(!!me?.is_registered)
  /* a product with colours needs one picked first, on its page, so only a one-colour product is counted here */
  const line = p.variants_count === 1 ? cart?.items.find(i => i.product_id === p.id) : undefined
  const add = () => (p.variants_count > 1 ? navigate(`/product/${p.id}`) : quickAdd(p))

  const badges = (
    <div className="absolute top-2 left-2 flex flex-col items-start gap-1">
      {p.is_new && <NewBadge />}
      {p.discount_percent > 0 && <Discount percent={p.discount_percent} />}
    </div>
  )
  const heart = (
    <button type="button" aria-label={t('like')} aria-pressed={p.is_liked} onClick={() => like.mutate({ id: p.id, liked: !p.is_liked })}
      className={`absolute top-2 right-2 z-10 grid place-items-center rounded-full backdrop-blur-sm transition active:scale-90 ${glass ? 'size-7 bg-black/25' : 'size-8 bg-elevated/80'}`}>
      <Heart className={`size-4 ${p.is_liked ? 'fill-brand-accent text-brand-accent' : ''}`} strokeWidth={1.8} />
    </button>
  )
  const stepper = line && (
    <Stepper value={line.quantity} max={Math.min(99, line.available_qty)} busy={setQty.isPending}
      onChange={quantity => setQty.mutate({ variantId: line.variant_id, quantity })}
      className={`relative z-10 w-full! rounded-full! ${glass ? 'border-white bg-white text-ink' : ''}`} />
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
          {heart}
          {p.in_stock && (line ? <div className="absolute inset-x-1.5 bottom-1.5">{stepper}</div> : (
            <button type="button" aria-label={t('addToCart')} onClick={add} className="absolute right-2 bottom-2 z-10 grid size-7 place-items-center rounded-full bg-white text-brand shadow">
              <Plus className="size-4" />
            </button>
          ))}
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
      {/* overflow-hidden keeps the box square: without it a tall photo stretches the box, the card and its row */}
      <div className={`relative m-1 aspect-square overflow-hidden rounded-[20px] transition-colors duration-300 ${line ? 'bg-brand-soft' : ''}`}>
        <Img src={p.image} alt={p.name} className={`size-full object-contain py-3 ${p.in_stock ? '' : 'opacity-40'}`} />
        {badges}
        {heart}
        {p.variants_count > 1 && (
          <span className="absolute right-2 bottom-1 rounded-full bg-elevated px-2 py-0.5 text-[10px] font-medium shadow-sm">{t('colorsCount', { n: p.variants_count })}</span>
        )}
        {!p.in_stock && <span className="absolute inset-x-2 bottom-1 rounded-full bg-ink/75 py-1 text-center text-xs font-medium text-bg">{t('soldOut')}</span>}
      </div>
      <div className="flex flex-1 flex-col px-3 pb-3">
        {name}
        <div className="mt-1 flex min-w-0 items-center gap-1 text-xs font-medium text-muted">
          {p.rating_count > 0 && <><Rating avg={p.rating_avg} count={p.rating_count} /><span>•</span></>}
          <span className="truncate">{p.brand.name}</span>
        </div>
        <div className="mt-auto flex items-end justify-between gap-1 pt-2">
          {stepper || (
            <>
              <Price price={p.price} old={p.old_price} />
              {p.in_stock && (
                <button type="button" aria-label={t('addToCart')} onClick={add} className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full border border-line transition active:scale-90">
                  <Plus className="size-5" strokeWidth={1.5} />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  )
}
