import { ArrowDownWideNarrow, ChevronRight, Filter, SearchX } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { queryString } from '@shared/api'
import type { CategoryNode, ProductQuery } from '@shared/types'
import { useBrands, useCategories, useCollection, useProducts } from '../api/catalog'
import { SearchLink } from '../components/CatalogParts'
import { FilterSheet, SortSheet } from '../components/FilterSheet'
import PageHeader from '../components/PageHeader'
import { ProductGrid } from '../components/ProductGrid'
import { Button, Chip, Countdown, Empty } from '../components/ui'
import { t } from '../i18n'
import { filterCount, listUrl, readQuery } from '../lib/params'
import { SearchHistory, SearchTop } from './Search'

/** Any product list — a category, brand, collection, quick filter — and, with `search`, the search page, laid
 *  out as mcosmetic.uz: a category has a picture header and first lists its subcategories ("all products" opens
 *  the list, `?all=1`); other lists have a plain title. Filters live in the address in the API's own keys. */
export default function Products({ search = false }: { search?: boolean }) {
  const [params, setParams] = useSearchParams()
  const query = useMemo(() => readQuery(params), [params])
  const { data: categories = [] } = useCategories()
  const category = query.category_id ? findCategory(categories, query.category_id) : undefined
  const filters = filterCount(query)
  const browse = !search && !!category?.children.length && !params.has('all') && !filters && !query.sort
  const showList = !search || !!query.q
  const list = useProducts(query, showList)
  const header = useHeader(query, category)
  const [sheet, setSheet] = useState<'sort' | 'filter' | null>(null)
  const scope: ProductQuery = { q: query.q, category_id: query.category_id, collection_id: query.collection_id }

  const apply = (next: ProductQuery) => {
    const address = new URLSearchParams(queryString(next).slice(1))
    if (params.has('all')) address.set('all', '1')
    setParams(address, { replace: true })
    setSheet(null)
  }
  /* typed text changes only `q`; read from the current address so a sort picked meanwhile stays */
  const searchFor = (q: string) => setParams(prev => queryString({ ...readQuery(prev), q: q || undefined }).slice(1), { replace: true })
  const showAll = () => setParams(prev => { const next = new URLSearchParams(prev); next.set('all', '1'); return next })

  return (
    <div>
      {search ? (
        <SearchTop value={query.q ?? ''} onSearch={searchFor} />
      ) : category ? (
        <div className="relative grid h-[201px] items-end overflow-hidden rounded-b-[32px] bg-linear-to-br from-brand-accent to-brand">
          {category.image && <img src={category.image} alt="" className="absolute inset-0 size-full object-cover" />}
          <div className="absolute inset-0 bg-black/25" />
          <h1 className="relative px-4 pb-6 text-center text-[28px] leading-8 font-semibold text-white">{category.name}</h1>
        </div>
      ) : (
        <PageHeader title={header.title}>{header.endsAt && <Countdown to={header.endsAt} />}</PageHeader>
      )}

      {showList && (
        <div className={`flex items-center justify-end gap-2 px-4 ${category ? 'pt-4' : ''}`}>
          {!search && <SearchLink className="min-w-0 flex-1" />}
          <Round label={t('sortTitle')} onClick={() => setSheet('sort')}><ArrowDownWideNarrow className="size-5" /></Round>
          <Round label={t('filters')} dot={filters > 0} onClick={() => setSheet('filter')}><Filter className="size-5" /></Round>
        </div>
      )}

      {browse && category ? (
        <nav className="flex flex-col gap-2 px-4 pt-4">
          <Row onClick={showAll} brand>{t('allInCategory', { n: list.total })}</Row>
          {category.children.map(c => <Row key={c.id} to={listUrl({ category_id: c.id })}>{c.name}</Row>)}
        </nav>
      ) : (
        <>
          <SubCategories categories={categories} query={query} onPick={id => apply({ ...query, category_id: id })} />
          <div className="pt-4">
            {showList ? (
              <ProductGrid
                list={list}
                empty={
                  <Empty icon={SearchX} title={t('nothingFound')} text={t('nothingFoundHint')}>
                    {filters > 0 && <Button className="w-full" onClick={() => apply({ ...scope, sort: query.sort })}>{t('clear')}</Button>}
                  </Empty>
                }
              />
            ) : (
              <SearchHistory onPick={searchFor} />
            )}
          </div>
        </>
      )}

      <SortSheet open={sheet === 'sort'} value={query.sort ?? 'top'} onPick={sort => apply({ ...query, sort })} onClose={() => setSheet(null)} />
      <FilterSheet open={sheet === 'filter'} query={query} onApply={apply} onClose={() => setSheet(null)} />
    </div>
  )
}

/** A 48 px round outlined button (sort, filter); a dot shows filters are on. */
function Round({ label, dot = false, onClick, children }: { label: string; dot?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="relative grid size-12 shrink-0 place-items-center rounded-full border border-line">
      {children}
      {dot && <span className="absolute top-2.5 right-2.5 size-2.5 rounded-full border-2 border-bg bg-brand" />}
    </button>
  )
}

/** A subcategory row: 48 px, text and a chevron; "all products" in the brand colour. */
function Row({ to, onClick, brand = false, children }: { to?: string; onClick?: () => void; brand?: boolean; children: ReactNode }) {
  const className = `flex h-12 items-center justify-between gap-3 pr-4 pl-3 text-left font-medium ${brand ? 'text-brand' : ''}`
  const inner = <><span className="truncate">{children}</span><ChevronRight className="size-5 shrink-0 text-muted" /></>
  return to ? <Link to={to} className={className}>{inner}</Link> : <button type="button" onClick={onClick} className={className}>{inner}</button>
}

export const findCategory = (nodes: CategoryNode[], id: number): CategoryNode | undefined => {
  for (const node of nodes) {
    const found = node.id === id ? node : findCategory(node.children, id)
    if (found) return found
  }
}
/** The category whose children are shown as chips: the chosen one if it has children, otherwise its parent. */
const chipsBase = (nodes: CategoryNode[], id: number, parent?: CategoryNode): CategoryNode | undefined => {
  for (const node of nodes) {
    if (node.id === id) return node.children.length ? node : parent
    const found = chipsBase(node.children, id, node)
    if (found) return found
  }
}

/** The title of a list that is not a category: its collection (with its end time), brand, search or quick filter. */
function useHeader(q: ProductQuery, category: CategoryNode | undefined): { title: string; endsAt: string | null } {
  const { data: brands = [] } = useBrands()
  const { data: collection } = useCollection(q.collection_id)
  if (category) return { title: category.name, endsAt: null }
  if (q.collection_id) return { title: collection?.title ?? '', endsAt: collection?.ends_at ?? null }
  const brand = q.brand_ids?.length === 1 ? brands.find(b => b.id === q.brand_ids?.[0]) : undefined
  return { title: brand?.name ?? (q.q ? `«${q.q}»` : t(q.discount_min ? 'chipDiscount' : q.sort === 'new' ? 'chipNew' : 'homeTop')), endsAt: null }
}

function SubCategories({ categories, query, onPick }: { categories: CategoryNode[]; query: ProductQuery; onPick: (id: number) => void }) {
  const base = query.category_id ? chipsBase(categories, query.category_id) : undefined
  if (!base?.children.length) return null
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pt-4">
      {[base, ...base.children].map(c => (
        <Chip key={c.id} active={c.id === query.category_id} onClick={() => onPick(c.id)}>
          {c.id === base.id ? t('seeAll') : c.name}
        </Chip>
      ))}
    </div>
  )
}
