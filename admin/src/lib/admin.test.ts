import { describe, expect, it } from 'vitest'
import { compactSum } from '../components/SalesChart'
import type { Category } from '../types'
import { categoryTree } from './client'
import { sum } from './labels'

describe('money', () => {
  it('adds the currency', () => {
    expect(sum(189000).replace(/\s/g, ' ')).toBe('189 000 soʻm')
  })

  it('shortens chart axis labels', () => {
    expect(compactSum(0)).toBe('0')
    expect(compactSum(500)).toBe('500')
    expect(compactSum(800_000)).toBe('800 ming')
    expect(compactSum(999_700)).toBe('1 mln')
    expect(compactSum(1_000_000)).toBe('1 mln')
    expect(compactSum(1_250_000)).toBe('1,3 mln')
    expect(compactSum(15_000_000)).toBe('15 mln')
  })
})

describe('categoryTree', () => {
  const cat = (id: number, name: string, parent_id: number | null, sort_order = 0) =>
    ({ id, name, parent_id, sort_order, is_active: true, image_id: null, image: null }) as Category

  it('puts children under their parent, ordered by sort_order then name', () => {
    const tree = categoryTree([cat(2, 'Yuz uchun', 1), cat(4, 'Makiyaj', null, 2), cat(1, 'Parvarish', null, 1), cat(3, 'Tana uchun', 1)])
    expect(tree.map(c => [c.name, c.depth])).toEqual([['Parvarish', 0], ['Tana uchun', 1], ['Yuz uchun', 1], ['Makiyaj', 0]])
  })
})
