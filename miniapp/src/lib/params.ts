/* Product list filters live in the address (/products?category_id=2&sort=price_asc): going back restores the same
   list and scroll, and the keys are the API's own, so the same object goes to GET /products. */
import { queryString } from '@shared/api'
import type { Banner, ProductQuery, Sort } from '@shared/types'

export const SORTS: Sort[] = ['top', 'new', 'price_asc', 'price_desc', 'discount', 'rating', 'name_asc', 'name_desc']
const NUMBERS = ['category_id', 'collection_id', 'price_min', 'price_max', 'discount_min'] as const

export function readQuery(params: URLSearchParams): ProductQuery {
  const query: ProductQuery = {}
  const q = params.get('q')?.trim()
  if (q) query.q = q
  for (const key of NUMBERS) {
    const value = Number(params.get(key))
    if (params.get(key) && Number.isFinite(value)) query[key] = value
  }
  const brands = params.getAll('brand_ids').map(Number).filter(Number.isFinite)
  if (brands.length) query.brand_ids = brands
  if (params.get('in_stock') === 'true') query.in_stock = true
  const sort = params.get('sort') as Sort | null
  if (sort && SORTS.includes(sort)) query.sort = sort
  return query
}

export const listUrl = (query: ProductQuery) => `/products${queryString(query)}`

/** How many filters of the filter sheet are on (price counts once). */
export const filterCount = (q: ProductQuery) =>
  Number(q.price_min !== undefined || q.price_max !== undefined) + Number(!!q.brand_ids?.length) + Number(!!q.discount_min) + Number(!!q.in_stock)

/** Where a home banner leads, by its link_type. */
export function bannerUrl(b: Banner): string | null {
  if (b.link_id === null) return null
  switch (b.link_type) {
    case 'product': return `/product/${b.link_id}`
    case 'category': return listUrl({ category_id: b.link_id })
    case 'brand': return listUrl({ brand_ids: [b.link_id] })
    case 'collection': return listUrl({ collection_id: b.link_id })
    default: return null
  }
}

/** p_12 → the product, o_1024 → the order, checkout → back to the order form (the bot's "Buyurtmaga qaytish"). */
export function deepLink(start: string): string | null {
  const m = start.match(/^([po])_(\d+)$/)
  if (m) return m[1] === 'p' ? `/product/${m[2]}` : `/orders/${m[2]}`
  return start === 'checkout' ? '/checkout' : null
}
