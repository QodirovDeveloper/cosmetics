/* Server data lives in TanStack Query's cache: lists come back instantly when the user goes back, and a like or a
   cart change updates every place that shows the product. */
import { MutationCache, QueryCache, QueryClient, useInfiniteQuery, type InfiniteData } from '@tanstack/react-query'
import { api, ApiError, errorCode, type Query } from '@shared/api'
import type { Home, Page, ProductCard } from '@shared/types'
import { createStore } from '@shared/store'

/** What the whole app shows: the shop, or one of the screens that stop it. */
export type Gate = 'loading' | 'ready' | 'blocked' | 'reopen' | 'error'
export const gate = createStore<Gate>('loading')
const stopIfBlocked = (e: unknown) => { if (errorCode(e) === 'user_blocked') gate.set('blocked') }

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: stopIfBlocked }),
  mutationCache: new MutationCache({ onError: stopIfBlocked }),
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      /* a lost connection or a server hiccup is tried twice more; 4xx answers are final */
      retry: (count, e) => count < 2 && e instanceof ApiError && (e.status === 0 || e.status >= 500),
    },
  },
})

export const PAGE_SIZE = 20
export interface Paged<T> {
  items: T[]
  total: number
  isPending: boolean
  isError: boolean
  refetch: () => unknown
  hasNextPage: boolean
  isFetchingNextPage: boolean
  fetchNextPage: () => unknown
}

/** A `{items, total}` list read page by page (infinite scroll). */
export function usePaged<T>(key: readonly unknown[], path: string, query: Query = {}, enabled = true): Paged<T> {
  const q = useInfiniteQuery({
    queryKey: [...key, query],
    queryFn: ({ pageParam }) => api<Page<T>>(path, { query: { ...query, limit: PAGE_SIZE, offset: pageParam } }),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((n, p) => n + p.items.length, 0)
      return loaded < last.total && last.items.length > 0 ? loaded : undefined
    },
    enabled,
  })
  return {
    items: q.data?.pages.flatMap(p => p.items) ?? [],
    total: q.data?.pages[0]?.total ?? 0,
    isPending: enabled && q.isPending,
    isError: q.isError,
    refetch: q.refetch,
    hasNextPage: q.hasNextPage,
    isFetchingNextPage: q.isFetchingNextPage,
    fetchNextPage: q.fetchNextPage,
  }
}

/** Changes one product wherever it is cached: its page, lists, rails on the home page, similar products. */
export function patchProduct(id: number, patch: Partial<ProductCard>) {
  const fix = <T extends ProductCard>(p: T): T => (p.id === id ? { ...p, ...patch } : p)
  const fixPages = (d?: InfiniteData<Page<ProductCard>>) => d && { ...d, pages: d.pages.map(pg => ({ ...pg, items: pg.items.map(fix) })) }
  queryClient.setQueriesData<ProductCard>({ queryKey: ['product', id] }, d => d && fix(d))
  queryClient.setQueriesData<InfiniteData<Page<ProductCard>>>({ queryKey: ['products'] }, fixPages)
  queryClient.setQueriesData<InfiniteData<Page<ProductCard>>>({ queryKey: ['likes'] }, fixPages)
  queryClient.setQueriesData<ProductCard[]>({ queryKey: ['similar'] }, d => d?.map(fix))
  queryClient.setQueryData<Home>(['home'], d => d && { ...d, collections: d.collections.map(c => ({ ...c, products: c.products.map(fix) })) })
}
