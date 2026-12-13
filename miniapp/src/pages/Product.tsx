import { Heart, Link2, Truck, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import type { Media, ProductDetail, Variant } from '@shared/types'
import { useLike, useProduct, useReviews, useSimilar } from '../api/catalog'
import BuyBar from '../components/BuyBar'
import Gallery from '../components/Gallery'
import ProductCard from '../components/ProductCard'
import { Discount, ErrorBlock, NewBadge, Rating, RoundButton, SeeAll, Skeleton, Tabs } from '../components/ui'
import { money, t } from '../i18n'
import { listUrl } from '../lib/params'
import { haptic, productLink, share } from '../lib/telegram'
import { ReviewItem } from './Reviews'

/** The chosen colour's own media first, then the common ones (variant_id = null). */
function galleryFor(p: ProductDetail, variantId: number | undefined): Media[] {
  const own = p.media.filter(m => m.variant_id !== null && m.variant_id === variantId)
  const common = p.media.filter(m => m.variant_id === null)
  return own.length + common.length ? [...own, ...common] : p.media
}

type Tab = 'about' | 'reviews' | 'delivery'

/** The product, laid out as mcosmetic.uz's page: the gallery, a rounded sheet with name, price, colours and tabs,
 *  similar products, and the bottom bar (back + "Savatga"). */
export default function Product() {
  const id = Number(useParams().id)
  const { data: p, isPending, isError, refetch } = useProduct(id)
  const like = useLike()
  const [chosen, setChosen] = useState<number>()
  const [tab, setTab] = useState<Tab>('about')

  if (isPending) return <div className="flex flex-col gap-4"><Skeleton className="aspect-[3/4] rounded-none" /><Skeleton className="mx-4 h-8" /></div>
  if (isError || !p) return <ErrorBlock onRetry={refetch} />
  /* the first colour in stock is chosen until the user picks one */
  const variant = p.variants.find(v => v.id === chosen) ?? p.variants.find(v => v.stock > 0) ?? p.variants[0]
  const tabs: [Tab, string][] = [['about', t('description')], ['reviews', `${t('reviews')} ${p.rating_count || ''}`], ['delivery', t('delivery')]]

  return (
    <div>
      <Gallery key={variant?.id} media={galleryFor(p, variant?.id)} alt={p.name}>
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          <RoundButton label={t('share')} onClick={() => share(productLink(p.id), p.name)}><Link2 className="size-5" /></RoundButton>
          <RoundButton label={t('like')} onClick={() => like.mutate({ id: p.id, liked: !p.is_liked })}>
            <Heart className={`size-5 ${p.is_liked ? 'fill-brand-accent text-brand-accent' : ''}`} />
          </RoundButton>
        </div>
      </Gallery>

      <div className="relative -mt-6 flex flex-col gap-6 rounded-t-3xl bg-elevated px-4 pt-6">
        <div>
          <h1 className="text-[28px] leading-8 font-semibold">{p.name}</h1>
          {(p.is_new || p.discount_percent > 0) && (
            <div className="mt-3 flex gap-1.5">{p.is_new && <NewBadge />}{p.discount_percent > 0 && <Discount percent={p.discount_percent} solid />}</div>
          )}
          <p className="mt-3 text-[28px] leading-8 font-semibold">{money(p.price)}</p>
          {p.old_price && (
            <p className="mt-1 text-sm">
              <span className="text-muted line-through">{money(p.old_price)}</span> <span className="font-medium text-brand">−{p.discount_percent}%</span>
            </p>
          )}
          {p.rating_count > 0 && (
            <button type="button" onClick={() => setTab('reviews')} className="mt-2 flex items-center gap-2 text-sm text-muted">
              <Rating avg={p.rating_avg} count={p.rating_count} />
            </button>
          )}
        </div>

        {p.variants.length > 1 && <Colors variants={p.variants} value={variant?.id} onChange={setChosen} />}
        {variant && variant.stock > 0 && variant.stock <= 5 && <p className="-mt-3 text-sm font-medium text-warn">{t('stockLeft', { n: variant.stock })}</p>}

        <div>
          <div className="-mx-4"><Tabs value={tab} items={tabs} onChange={setTab} /></div>
          <div className="pt-4">
            {tab === 'about' && <About product={p} />}
            {tab === 'reviews' && <ReviewsTab product={p} />}
            {tab === 'delivery' && (
              <div className="flex flex-col gap-3 text-sm">
                <p className="flex items-center gap-3"><Truck className="size-5 shrink-0 text-brand" />{t('deliveryArea')}</p>
                <p className="flex items-center gap-3"><Wallet className="size-5 shrink-0 text-brand" />{t('payOnDelivery')}</p>
              </div>
            )}
          </div>
        </div>
        <Similar id={p.id} />
      </div>
      <BuyBar variant={variant} />
    </div>
  )
}

/** Colour circles (or names, when a colour has no hex code); a sold-out colour is crossed out but can be looked at. */
function Colors({ variants, value, onChange }: { variants: Variant[]; value?: number; onChange: (id: number) => void }) {
  const current = variants.find(v => v.id === value)
  const swatches = variants.every(v => v.color_hex)
  const pick = (id: number) => { haptic('tap'); onChange(id) }
  return (
    <section>
      <p className="mb-3 text-sm">
        <span className="text-muted">{t('color')}: </span>
        <span className="font-semibold">{current?.color}</span>
        {current?.stock === 0 && <span className="text-muted"> · {t('soldOut')}</span>}
      </p>
      <div className="flex flex-wrap gap-2.5">
        {variants.map(v => swatches ? (
          <button key={v.id} type="button" aria-label={v.color ?? ''} aria-pressed={v.id === value} onClick={() => pick(v.id)}
            className={`relative grid size-9 place-items-center rounded-full ${v.id === value ? 'ring-2 ring-ink ring-offset-2 ring-offset-elevated' : ''}`}
            style={{ background: v.color_hex ?? undefined }}>
            {v.stock === 0 && <span className="h-0.5 w-10 rotate-45 rounded-full bg-white/90" />}
          </button>
        ) : (
          <button key={v.id} type="button" aria-pressed={v.id === value} onClick={() => pick(v.id)}
            className={`h-[42px] rounded-full border px-5 text-sm font-medium ${v.id === value ? 'border-brand' : 'border-line'} ${v.stock === 0 ? 'text-muted line-through' : ''}`}>
            {v.color}
          </button>
        ))}
      </div>
    </section>
  )
}

function About({ product: p }: { product: ProductDetail }) {
  const [open, setOpen] = useState(false)
  const long = p.description.length > 240
  return (
    <div className="flex flex-col gap-4">
      {p.description && <p className={`text-sm leading-relaxed whitespace-pre-line ${long && !open ? 'line-clamp-5' : ''}`}>{p.description}</p>}
      {long && <button type="button" onClick={() => setOpen(!open)} className="self-start text-sm font-medium underline underline-offset-4">{open ? t('readLess') : t('readMore')}</button>}
      <div className="flex flex-wrap gap-2">
        {[{ ...p.brand, to: listUrl({ brand_ids: [p.brand.id] }) }, ...p.category_path.map(c => ({ ...c, to: listUrl({ category_id: c.id }) }))].map(x => (
          <Link key={x.to} to={x.to} className="rounded-full border border-line px-3.5 py-2 text-sm">{x.name}</Link>
        ))}
      </div>
    </div>
  )
}

function ReviewsTab({ product }: { product: ProductDetail }) {
  const list = useReviews(product.id)
  const to = `/product/${product.id}/reviews`
  if (!list.isPending && !list.items.length) {
    return <div className="flex items-center justify-between gap-3"><p className="text-sm text-muted">{t('noReviews')}</p><SeeAll to={to} label={t('writeReview')} /></div>
  }
  return (
    <div className="flex flex-col gap-3">
      {list.items.slice(0, 3).map(r => <ReviewItem key={r.id} review={r} />)}
      <SeeAll to={to} label={t('allReviews', { n: list.total })} />
    </div>
  )
}

function Similar({ id }: { id: number }) {
  const { data } = useSimilar(id)
  if (!data?.length) return null
  return (
    <section className="pb-4">
      <h2 className="mb-4 text-[22px] leading-7 font-medium">{t('similar')}</h2>
      <div className="grid grid-cols-2 gap-2">{data.map(p => <ProductCard key={p.id} p={p} />)}</div>
    </section>
  )
}
