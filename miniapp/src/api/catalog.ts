/* Catalog, product pages, likes and reviews. The catalog needs no account; a token (when signed in) adds is_liked
   and counts a product page view for the TOP list. */
import { useMutation, useQuery } from '@tanstack/react-query'
import { api } from '@shared/api'
import type { Brand, CategoryNode, Collection, Filters, Home, Media, ProductCard, ProductDetail, ProductQuery, Review } from '@shared/types'
import { patchProduct, queryClient, usePaged } from '../lib/client'
import { withAccount } from '../lib/session'
import { showError } from '../lib/toast'
import { haptic } from '../lib/telegram'

const RARELY = 10 * 60_000

export const useHome = () => useQuery({ queryKey: ['home'], queryFn: () => api<Home>('/home') })
export const useCategories = () => useQuery({ queryKey: ['categories'], queryFn: () => api<CategoryNode[]>('/categories'), staleTime: RARELY })
export const useBrands = () => useQuery({ queryKey: ['brands'], queryFn: () => api<Brand[]>('/brands'), staleTime: RARELY })
export const useCollection = (id?: number) =>
  useQuery({ queryKey: ['collection', id], queryFn: () => api<Collection>(`/collections/${id}`), enabled: id !== undefined })

export const useProducts = (query: ProductQuery, enabled = true) => usePaged<ProductCard>(['products'], '/products', query, enabled)
export const useFilters = (query: ProductQuery, enabled: boolean) =>
  useQuery({ queryKey: ['filters', query], queryFn: () => api<Filters>('/products/filters', { query }), enabled })

export const productQuery = (id: number) => ({ queryKey: ['product', id], queryFn: () => api<ProductDetail>(`/products/${id}`) })
export const useProduct = (id: number) => useQuery(productQuery(id))
export const useSimilar = (id: number) => useQuery({ queryKey: ['similar', id], queryFn: () => api<ProductCard[]>(`/products/${id}/similar`) })

export const useLikes = (enabled: boolean) => usePaged<ProductCard>(['likes'], '/me/likes', {}, enabled)
export function useLike() {
  return useMutation({
    mutationFn: ({ id, liked }: { id: number; liked: boolean }) =>
      withAccount(() => api(`/products/${id}/like`, { method: liked ? 'POST' : 'DELETE' })),
    onMutate: ({ id, liked }) => {
      haptic('tap')
      patchProduct(id, { is_liked: liked })
    },
    onError: (e, { id, liked }) => {
      patchProduct(id, { is_liked: !liked })
      showError(e)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['likes'] }),
  })
}

export const useReviews = (productId: number) => usePaged<Review>(['reviews', productId], `/products/${productId}/reviews`)
/** A new review changes the product's rating too. */
const reviewChanged = (productId: number) =>
  Promise.all([['reviews', productId], ['product', productId]].map(queryKey => queryClient.invalidateQueries({ queryKey })))

export function useSaveReview(productId: number) {
  return useMutation({
    mutationFn: (body: { rating: number; text: string | null; photo_ids: number[] }) =>
      withAccount(() => api<Review>(`/products/${productId}/review`, { method: 'PUT', body })),
    onSuccess: () => reviewChanged(productId),
    onError: showError,
  })
}
export function useDeleteReview(productId: number) {
  return useMutation({
    mutationFn: () => api(`/products/${productId}/review`, { method: 'DELETE' }),
    onSuccess: () => reviewChanged(productId),
    onError: showError,
  })
}
/** A review photo (≤ 15 MB, JPEG/PNG/WebP); its id goes into photo_ids. */
export function uploadImage(file: File) {
  const form = new FormData()
  form.append('file', file)
  return api<Media>('/uploads/images', { form })
}
