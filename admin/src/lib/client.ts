/* Server data in TanStack Query's cache. Tables read one page at a time (usePage); every change goes through
   useAction, which shows the result and refreshes what it touched. */
import { keepPreviousData, QueryClient, useMutation, useQuery } from '@tanstack/react-query'
import { api, ApiError, errorCode, type Query } from '@shared/api'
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

/** Deletes a product that was never ordered (with its pictures and videos). One that was ordered cannot be deleted
 *  (409 has_orders), so switching it off is offered instead. Resolves to what happened, or null when cancelled. */
export function useRemoveProduct() {
  return useMutation({
    mutationFn: async ({ id, name }: { id: number; name: string }) => {
      if (!window.confirm(`«${name}» oʻchirilsinmi? Rasm va videolari ham oʻchadi, qaytarib boʻlmaydi.`)) return null
      try {
        await api(`/admin/products/${id}`, { method: 'DELETE' })
        return 'deleted' as const
      } catch (e) {
        if (errorCode(e) !== 'has_orders') throw e
        if (!window.confirm('Bu mahsulot buyurtmalarda bor, uni oʻchirib boʻlmaydi. Oʻrniga nofaol qilinsinmi? Mijozlarga koʻrinmay qoladi.')) return null
        await api(`/admin/products/${id}`, { method: 'PATCH', body: { is_active: false } })
        return 'hidden' as const
      }
    },
    onSuccess: (result, { id }) => {
      if (!result) return
      if (result === 'deleted') queryClient.removeQueries({ queryKey: ['product', id] })
      else void queryClient.invalidateQueries({ queryKey: ['product', id] })
      void queryClient.invalidateQueries({ queryKey: ['products'] })
      toast(result === 'deleted' ? 'Oʻchirildi' : 'Nofaol qilindi')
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
