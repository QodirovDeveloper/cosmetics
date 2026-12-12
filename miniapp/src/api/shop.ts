/* Cart and orders: both need a registered customer. Every cart call answers with the whole cart, which simply
   replaces the cached one. */
import { useMutation, useQueries, useQuery } from '@tanstack/react-query'
import { api, errorCode } from '@shared/api'
import type { Cart, Order, OrderItem, OrderShort, ProductCard } from '@shared/types'
import { queryClient, usePaged } from '../lib/client'
import { withAccount } from '../lib/session'
import { haptic } from '../lib/telegram'
import { showError } from '../lib/toast'
import { productQuery } from './catalog'

export const useCart = (enabled: boolean) => useQuery({ queryKey: ['cart'], queryFn: () => api<Cart>('/cart'), enabled })
const refreshCart = () => queryClient.invalidateQueries({ queryKey: ['cart'] })

function useCartAction<V>(request: (value: V) => Promise<Cart>) {
  return useMutation({
    mutationFn: (value: V) => withAccount(() => request(value)),
    onSuccess: cart => queryClient.setQueryData(['cart'], cart),
    onError: e => {
      showError(e)
      if (errorCode(e) === 'insufficient_stock') void refreshCart()
    },
  })
}

/** quantity 0 removes the line */
export const useSetQty = () =>
  useCartAction(({ variantId, quantity }: { variantId: number; quantity: number }) =>
    api<Cart>(`/cart/items/${variantId}`, { method: 'PUT', body: { quantity } }))
export const useSelectLine = () =>
  useCartAction(({ variantId, selected }: { variantId: number; selected: boolean }) =>
    api<Cart>(`/cart/items/${variantId}`, { method: 'PUT', body: { is_selected: selected } }))
export const useSelectAll = () => useCartAction((selected: boolean) => api<Cart>('/cart/select', { body: { is_selected: selected } }))
export const useRemoveLines = () =>
  useCartAction((variantIds: number[]) => api<Cart>('/cart/items', { method: 'DELETE', query: { variant_ids: variantIds } }))

/** "+" on a product card. The card has no variant id, so the product (one colour only) is read first; it is cached,
 *  so opening its page afterwards is instant. Products with colours open their page instead. No message: the card
 *  itself turns into a stepper and the cart button appears in the bottom bar. */
export function useQuickAdd() {
  const setQty = useSetQty()
  return async (card: ProductCard) => {
    try {
      const product = await queryClient.fetchQuery(productQuery(card.id))
      const variant = product.variants.find(v => v.stock > 0)
      if (!variant) return
      const line = queryClient.getQueryData<Cart>(['cart'])?.items.find(i => i.variant_id === variant.id)
      setQty.mutate({ variantId: variant.id, quantity: (line?.quantity ?? 0) + 1 }, { onSuccess: () => haptic('success') })
    } catch (e) {
      showError(e)
    }
  }
}

export const useOrders = (enabled: boolean) => usePaged<OrderShort>(['orders'], '/orders', {}, enabled)
const orderQuery = (id: number) => ({ queryKey: ['order', id], queryFn: () => api<Order>(`/orders/${id}`) })
export const useOrder = (id: number) => useQuery(orderQuery(id))

/** "Previously bought": the products of the last 10 delivered orders, newest first, each once. The backend has
 *  no such list, so it is gathered from the orders (a delivered order never changes, so each is read once). */
export function usePurchased(enabled: boolean) {
  const orders = useOrders(enabled)
  const delivered = orders.items.filter(o => o.status === 'delivered').slice(0, 10)
  const details = useQueries({ queries: delivered.map(o => ({ ...orderQuery(o.id), staleTime: Infinity })) })
  const seen = new Set<number>()
  const items: (OrderItem & { bought_at: string })[] = []
  details.forEach((d, i) => d.data?.items.forEach(item => {
    if (seen.has(item.product_id)) return
    seen.add(item.product_id)
    items.push({ ...item, bought_at: delivered[i].created_at })
  }))
  return { items, isPending: enabled && (orders.isPending || details.some(d => d.isPending)) }
}

export function useCreateOrder() {
  return useMutation({
    mutationFn: (body: { comment: string | null; new_location: boolean }) => withAccount(() => api<Order>('/orders', { body })),
    onSuccess: order => {
      queryClient.setQueryData(['order', order.id], order)
      /* the cart lost the ordered lines, and the address sent through the bot is used up */
      for (const key of ['cart', 'orders', 'me']) void queryClient.invalidateQueries({ queryKey: [key] })
    },
    onError: e => {
      showError(e)
      if (['insufficient_stock', 'cart_empty'].includes(errorCode(e))) void refreshCart()
    },
  })
}

export function useCancelOrder(id: number) {
  return useMutation({
    mutationFn: () => api<Order>(`/orders/${id}/cancel`, { body: {} }),
    onSuccess: order => {
      queryClient.setQueryData(['order', id], order)
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
    onError: showError,
  })
}
