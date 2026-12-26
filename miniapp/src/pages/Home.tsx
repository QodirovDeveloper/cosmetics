import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import type { Banner, Home as HomeData, ProductQuery } from '@shared/types'
import { useCategories, useHome, useProducts } from '../api/catalog'
import { CategoryImage } from '../components/CatalogParts'
import { Logo } from '@shared/Logo'
import { MadeBy } from '@shared/MadeBy'
import { ProductGrid, ProductRail } from '../components/ProductGrid'
import { Chip, Countdown, Img, SectionHead, Skeleton } from '../components/ui'
import { t, type TKey } from '../i18n'
import { bannerUrl, listUrl } from '../lib/params'
import { openLink } from '../lib/telegram'

type HomeCollection = HomeData['collections'][number]

/* Quick filters over the TOP list (FRONTEND.md, task 3); kept in the address so going back shows the same list. */
const CHIPS: { id: string; label: TKey; query: ProductQuery }[] = [
  { id: 'top', label: 'sort_top', query: { sort: 'top' } },
  { id: 'discount', label: 'chipDiscount', query: { sort: 'top', discount_min: 1 } },
  { id: 'stock', label: 'chipInStock', query: { sort: 'top', in_stock: true } },
  { id: 'new', label: 'chipNew', query: { sort: 'new' } },
]

/** Banners, categories, the shop's collections and the TOP list, laid out as mcosmetic.uz's home page. */
export default function Home() {
  const [params, setParams] = useSearchParams()
  const chip = CHIPS.find(c => c.id === params.get('top')) ?? CHIPS[0]
  const home = useHome()
  const top = useProducts(chip.query)
  const banners = home.data?.banners ?? []

  return (
    <div className="flex flex-col gap-10">
      {home.isPending ? (
        <Skeleton className="aspect-[375/473] rounded-t-none rounded-b-[48px]" />
      ) : banners.length ? (
        <Banners banners={banners} />
      ) : (
        <header className="px-4 pt-4"><Logo /></header>
      )}
      <CategoryRow />
      {home.data?.collections.map(c => !!c.products.length && <CollectionBlock key={c.id} collection={c} />)}

      <section>
        <SectionHead title={t('homeTop')} to={listUrl(chip.query)} />
        <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto px-4">
          {CHIPS.map(c => (
            <Chip key={c.id} active={c.id === chip.id} onClick={() => setParams(c.id === 'top' ? {} : { top: c.id }, { replace: true, preventScrollReset: true })}>
              {t(c.label)}
            </Chip>
          ))}
        </div>
        <ProductGrid list={top} />
      </section>
      {/* under the last product: the list loads more while scrolling */}
      {!top.isPending && !top.hasNextPage && <MadeBy open={openLink} />}
    </div>
  )
}

/** Full-width pictures with rounded bottom corners and the logo over them (pictures look best at 4:5). */
function Banners({ banners }: { banners: Banner[] }) {
  const navigate = useNavigate()
  const [index, setIndex] = useState(0)
  return (
    <div className="relative aspect-[375/473] overflow-hidden rounded-b-[48px] bg-fill">
      <div onScroll={e => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="no-scrollbar flex size-full snap-x snap-mandatory overflow-x-auto">
        {banners.map(b => {
          const to = bannerUrl(b)
          return (
            <button key={b.id} type="button" onClick={() => to && navigate(to)} className={`size-full shrink-0 snap-center ${to ? '' : 'cursor-default'}`}>
              <Img src={b.image} alt="" className="size-full object-cover" />
            </button>
          )
        })}
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/35 to-transparent" />
      <div className="pointer-events-none absolute top-4 left-4"><Logo light /></div>
      {banners.length > 1 && (
        <div className="pointer-events-none absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/25 px-2.5 py-1.5 backdrop-blur-sm">
          {banners.map((b, i) => <span key={b.id} className={`size-1.5 rounded-full ${i === index ? 'bg-white' : 'bg-white/45'}`} />)}
        </div>
      )}
    </div>
  )
}

function CategoryRow() {
  const { data } = useCategories()
  if (!data?.length) return null
  return (
    <section>
      <SectionHead title={t('categories')} />
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4">
        {data.map((c, i) => (
          <Link key={c.id} to={listUrl({ category_id: c.id })} className="flex w-[105px] shrink-0 flex-col items-center gap-2 text-center">
            <CategoryImage category={c} index={i} className="size-[105px] rounded-3xl" />
            <span className="line-clamp-2 text-sm leading-4 font-medium">{c.name}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

/** A collection with a picture or an end date is a promo block (as mcosmetic's "catch the moment"): its picture
 *  (or the brand gradient) behind small see-through cards; other collections are a plain titled row. */
function CollectionBlock({ collection: c }: { collection: HomeCollection }) {
  const to = listUrl({ collection_id: c.id })
  if (!c.image && !c.ends_at) {
    return (
      <section>
        <SectionHead title={c.title} to={to} />
        <ProductRail products={c.products} />
      </section>
    )
  }
  return (
    <section className="relative mx-4 overflow-hidden rounded-[32px] bg-linear-to-br from-brand-accent to-brand">
      {c.image && <img src={c.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />}
      <div className="absolute inset-0 bg-linear-to-b from-black/10 via-transparent to-black/45" />
      <div className="relative flex flex-col gap-4 py-5">
        <div className="flex items-center gap-3 px-4">
          <h2 className="min-w-0 flex-1 truncate text-2xl font-bold tracking-[-0.03em] text-white">{c.title}</h2>
          {c.ends_at && <Countdown to={c.ends_at} />}
        </div>
        <ProductRail products={c.products} glass />
        <div className="px-4">
          <Link to={to} className="flex h-12 items-center justify-center rounded-full bg-white text-sm font-semibold text-brand">{t('seeAll')}</Link>
        </div>
      </div>
    </section>
  )
}
