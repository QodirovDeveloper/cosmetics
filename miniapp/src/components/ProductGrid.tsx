import { SearchX } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ProductCard as Card } from '@shared/types'
import { t } from '../i18n'
import type { Paged } from '../lib/client'
import ProductCard from './ProductCard'
import { Empty, ErrorBlock, LoadMore, Skeleton } from './ui'

/** Two columns of products with infinite scroll, a loading skeleton, an error with retry and an empty state. */
export function ProductGrid({ list, empty }: { list: Paged<Card>; empty?: ReactNode }) {
  if (list.isPending) return <GridSkeleton />
  if (list.isError) return <ErrorBlock onRetry={list.refetch} />
  if (!list.items.length) return <>{empty ?? <Empty icon={SearchX} title={t('nothingFound')} text={t('nothingFoundHint')} />}</>
  return (
    <div className="px-4">
      <div className="grid grid-cols-2 gap-2">
        {list.items.map(p => <ProductCard key={p.id} p={p} />)}
      </div>
      <LoadMore list={list} />
    </div>
  )
}

/** A row of products swiped sideways: white cards, or small see-through ones over a collection's picture. */
export function ProductRail({ products, glass = false }: { products: Card[]; glass?: boolean }) {
  return (
    <div className="no-scrollbar flex snap-x gap-2 overflow-x-auto scroll-px-4 px-4 pb-1">
      {products.map(p => (glass ? (
        <ProductCard key={p.id} p={p} glass />
      ) : (
        <div key={p.id} className="w-[179px] shrink-0 snap-start">
          <ProductCard p={p} />
        </div>
      )))}
    </div>
  )
}

export function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-2 px-4">
      {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-72" />)}
    </div>
  )
}
