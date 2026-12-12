import { describe, expect, it } from 'vitest'
import type { Banner, ProductQuery } from '@shared/types'
import { bannerUrl, deepLink, filterCount, listUrl, readQuery } from './params'

const read = (url: string) => readQuery(new URLSearchParams(url.split('?')[1] ?? ''))

describe('product list address', () => {
  it('keeps every filter through the address and back', () => {
    const query: ProductQuery = { q: 'krem', category_id: 2, brand_ids: [1, 5], price_min: 50000, price_max: 200000, discount_min: 1, in_stock: true, sort: 'price_asc' }
    expect(read(listUrl(query))).toEqual(query)
  })

  it('drops what the API would refuse', () => {
    expect(read('/products?q=%20%20&category_id=abc&sort=cheapest&in_stock=1&brand_ids=x')).toEqual({})
  })

  it('gives a bare address when nothing is chosen', () => {
    expect(listUrl({})).toBe('/products')
  })

  it('counts the price as one filter', () => {
    expect(filterCount({})).toBe(0)
    expect(filterCount({ price_min: 1, price_max: 2, brand_ids: [3], in_stock: true, sort: 'new' })).toBe(3)
  })
})

describe('banners', () => {
  const banner = (link_type: Banner['link_type'], link_id: number | null) => ({ id: 1, image: '', link_type, link_id }) as Banner
  it('opens what the admin chose', () => {
    expect(bannerUrl(banner('product', 12))).toBe('/product/12')
    expect(bannerUrl(banner('category', 3))).toBe('/products?category_id=3')
    expect(bannerUrl(banner('brand', 4))).toBe('/products?brand_ids=4')
    expect(bannerUrl(banner('collection', 5))).toBe('/products?collection_id=5')
  })
  it('opens nothing without a link', () => {
    expect(bannerUrl(banner('none', null))).toBeNull()
    expect(bannerUrl(banner('product', null))).toBeNull()
  })
})

describe('bot deep links', () => {
  it('maps start parameters to pages', () => {
    expect(deepLink('p_12')).toBe('/product/12')
    expect(deepLink('o_1024')).toBe('/orders/1024')
    expect(deepLink('checkout')).toBe('/checkout')
  })
  it('ignores anything else', () => {
    for (const start of ['', 'p_', 'x_1', 'p_12abc', 'location']) expect(deepLink(start)).toBeNull()
  })
})
