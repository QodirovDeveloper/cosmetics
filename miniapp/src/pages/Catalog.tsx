import { Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import type { CategoryNode } from '@shared/types'
import { useBrands, useCategories } from '../api/catalog'
import { SearchLink } from '../components/CatalogParts'
import { ErrorBlock, Skeleton } from '../components/ui'
import { t } from '../i18n'
import { listUrl } from '../lib/params'

/* mcosmetic's catalog: two columns of tiles, tall rose ones and short grey ones in turn, each placed in the
   shorter column — so tiles 0, 3, 4, 7… go left and 1, 2, 5, 6… go right. */
const leftColumn = (i: number) => i % 4 === 0 || i % 4 === 3

/** The search pill, top categories as tiles (a category's list includes its subcategories) and all brands. */
export default function Catalog() {
  const categories = useCategories()
  const brands = useBrands()
  const all = categories.data ?? []

  return (
    <div className="flex flex-col gap-6 pt-4">
      <div className="px-4">
        <SearchLink />
      </div>

      {categories.isError && <ErrorBlock onRetry={categories.refetch} />}
      <div className="grid grid-cols-2 items-start gap-2 px-4">
        {[true, false].map(left => (
          <div key={String(left)} className="flex flex-col gap-2">
            {categories.isPending && <Skeleton className={left ? 'h-[197px]' : 'h-[134px]'} />}
            {all.map((c, i) => (leftColumn(i) === left ? <Tile key={c.id} category={c} tall={i % 2 === 0} /> : null))}
          </div>
        ))}
      </div>

      {!!brands.data?.length && (
        <section className="px-4">
          <h2 className="mb-4 text-2xl leading-7 font-semibold tracking-[-0.03em] text-brand">{t('brands')}</h2>
          <div className="grid grid-cols-3 gap-2">
            {brands.data.map(b => (
              <Link key={b.id} to={listUrl({ brand_ids: [b.id] })} className="flex h-16 items-center justify-center rounded-3xl bg-fill px-2 text-center text-sm font-semibold">
                {b.logo ? <img src={b.logo} alt={b.name} loading="lazy" className="max-h-10 max-w-full object-contain" /> : b.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function Tile({ category: c, tall }: { category: CategoryNode; tall: boolean }) {
  return (
    <Link
      to={listUrl({ category_id: c.id })}
      className={`relative flex flex-col items-center overflow-hidden rounded-3xl px-3 pt-4 text-center ${tall ? 'h-[197px] bg-brand-soft' : 'h-[134px] bg-fill'}`}
    >
      <span className="relative z-10 text-sm leading-4 font-medium">{c.name}</span>
      {c.children.length > 0 && <span className="relative z-10 mt-1 line-clamp-1 text-[11px] text-muted">{c.children.map(x => x.name).join(' · ')}</span>}
      {c.image ? (
        <img src={c.image} alt="" loading="lazy" className={`absolute bottom-0 left-1/2 w-4/5 -translate-x-1/2 object-contain ${tall ? 'max-h-[130px]' : 'max-h-[80px]'}`} />
      ) : (
        <Sparkles className={`absolute bottom-5 text-brand-accent ${tall ? 'size-16' : 'size-10'}`} strokeWidth={1.2} />
      )}
    </Link>
  )
}
