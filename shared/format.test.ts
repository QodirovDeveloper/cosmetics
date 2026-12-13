import { afterEach, describe, expect, it, vi } from 'vitest'
import { formatDate, formatNumber, formatPhone, formatTime, fromLocalInput, mapLink, maskPhone, parseTime, tashkentDay, toE164, toLocalInput } from './format'

/* Intl puts a no-break space between thousands; compare with plain spaces. */
const plain = (s: string) => s.replace(/\s/g, ' ')

describe('formatNumber', () => {
  it('groups thousands and shows tiyin only when there are any', () => {
    expect(plain(formatNumber(189000))).toBe('189 000')
    expect(plain(formatNumber(98000.5))).toBe('98 000,50')
    expect(plain(formatNumber(1234567.891))).toBe('1 234 567,89')
    expect(formatNumber(0)).toBe('0')
  })
})

describe('dates in Tashkent time', () => {
  it('shifts UTC by five hours', () => {
    expect(formatDate('2026-12-12T09:30:00Z')).toBe('12-dekabr 2026, 14:30')
    expect(formatDate('2026-12-12T09:30:00Z', false)).toBe('12-dekabr 2026')
    expect(formatDate('2026-12-01', false)).toBe('1-dekabr 2026')
    expect(formatTime('2026-12-12T09:05:00Z')).toBe('14:05')
  })

  it('moves to the next day and year at 19:00 UTC', () => {
    expect(formatDate('2026-12-31T19:00:00Z')).toBe('1-yanvar 2027, 00:00')
  })

  it('reads a time without a zone as UTC, not as the phone time', () => {
    expect(parseTime('2026-12-12T09:30:00')).toBe(Date.parse('2026-12-12T09:30:00Z'))
    expect(parseTime('2026-12-12T14:30:00+05:00')).toBe(Date.parse('2026-12-12T09:30:00Z'))
    expect(formatDate('2026-12-12T09:30:00.123456')).toBe('12-dekabr 2026, 14:30')
  })

  it('fills datetime-local inputs in Tashkent time and reads them back', () => {
    expect(toLocalInput('2026-12-12T09:30:00Z')).toBe('2026-12-12T14:30')
    expect(fromLocalInput('2026-12-12T14:30')).toBe('2026-12-12T14:30:00+05:00')
    expect(Date.parse(fromLocalInput(toLocalInput('2026-12-12T09:30:00Z'))!)).toBe(Date.parse('2026-12-12T09:30:00Z'))
    expect(toLocalInput(null)).toBe('')
    expect(fromLocalInput('')).toBeNull()
  })

  describe('tashkentDay', () => {
    afterEach(() => { vi.useRealTimers() })
    it('is already tomorrow in Tashkent after 19:00 UTC', () => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date('2026-12-11T19:30:00Z'))
      expect(tashkentDay()).toBe('2026-12-12')
      expect(tashkentDay(-30)).toBe('2026-11-12')
    })
  })
})

describe('phones', () => {
  it('shows E.164 numbers in groups', () => {
    expect(formatPhone('+998901234567')).toBe('+998 90 123 45 67')
    expect(formatPhone('12345')).toBe('12345')
  })

  it('accepts what people type and refuses non-Uzbek numbers', () => {
    for (const typed of ['90 123 45 67', '+998 90 123-45-67', '998901234567', '(90) 1234567']) expect(toE164(typed)).toBe('+998901234567')
    for (const typed of ['', '12345', '+7 912 345 67 89', '90 123 45 6', '90 123 45 678', '+998 90 123 45 678', '01 234 56 78']) expect(toE164(typed)).toBeNull()
  })

  it('keeps a phone field to 9 digits after +998, grouped', () => {
    expect(maskPhone('9')).toBe('9')
    expect(maskPhone('901234')).toBe('90 123 4')
    expect(maskPhone('90 123 45 67')).toBe('90 123 45 67')
    expect(maskPhone('90 123 45 678')).toBe('90 123 45 67')
    expect(maskPhone('+998 90 123 45 67')).toBe('90 123 45 67')
    expect(maskPhone('998 99 812 34 56')).toBe('99 812 34 56')
    expect(maskPhone('99 812 34 567')).toBe('99 812 34 56')
    expect(maskPhone('abc')).toBe('')
  })
})

it('links a point to the map', () => {
  expect(mapLink({ latitude: 37.2242, longitude: 67.2783 })).toBe('https://maps.google.com/?q=37.2242,67.2783')
})
