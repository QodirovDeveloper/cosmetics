/* Server data in TanStack Query's cache. Tables read one page at a time (usePage); every change goes through
   useAction, which shows the result and refreshes what it touched. */
import { keepPreviousData, QueryClient, useMutation, useQuery } from '@tanstack/react-query'
import { api, ApiError, type Query } from '@shared/api'
import type { Page } from '@shared/types'
import type { AdminBrand, Category } from '../types'
import { showError, toast } from './toast'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (count, e) => count < 1 && e instanceof ApiError && (e.status === 0 || e.status >= 500),
    },
  },
})

export const PAGE_SIZE = 20

/** One page of a `{items, total}` list; the previous page stays on screen while the next one loads. */
export function usePage<T>(key: string, path: string, query: Query, page: number,
  { refetchInterval, enabled }: { refetchInterval?: number | ((data: Page<T> | undefined) => number | false); enabled?: boolean } = {}) {
  return useQuery({
    queryKey: [key, query, page],
    queryFn: () => api<Page<T>>(path, { query: { ...query, limit: PAGE_SIZE, offset: page * PAGE_SIZE } }),
    placeholderData: keepPreviousData,
    refetchInterval: typeof refetchInterval === 'function' ? q => refetchInterval(q.state.data) : refetchInterval,
    enabled,
  })
}

/** A change on the server: on success the listed caches are refreshed and `done` is shown; errors are shown. */
export function useAction<V, R = unknown>(run: (value: V) => Promise<R>, refresh: string[], done?: string) {
  return useMutation({
    mutationFn: run,
    onSuccess: () => {
      for (const key of refresh) void queryClient.invalidateQueries({ queryKey: [key] })
      if (done) toast(done)
    },
    onError: showError,
  })
}

/* Lists many pages need (all of them, with inactive ones). */
export const useCategories = () => useQuery({ queryKey: ['categories'], queryFn: () => api<Category[]>('/admin/categories') })
export const useBrands = () => useQuery({ queryKey: ['brands'], queryFn: () => api<AdminBrand[]>('/admin/brands') })

/** Categories as a tree, flattened in order with their depth: for selects and the categories page. */
export function categoryTree(all: Category[]): (Category & { depth: number })[] {
  const out: (Category & { depth: number })[] = []
  const walk = (parent: number | null, depth: number) =>
    all
      .filter(c => c.parent_id === parent)
      .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name))
      .forEach(c => {
        out.push({ ...c, depth })
        walk(c.id, depth + 1)
      })
  walk(null, 0)
  return out
}
