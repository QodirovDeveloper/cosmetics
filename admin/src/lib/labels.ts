/* Words the panel shows for the backend's codes (the panel is in Uzbek only, for the shop's staff). */
import { formatNumber } from '@shared/format'
import type { LinkType, OrderStatus } from '@shared/types'
import type { BroadcastStatus, Role } from '../types'

export const STATUS: Record<OrderStatus, { label: string; tone: string }> = {
  new: { label: 'Yangi', tone: 'bg-gold-soft text-[#7a5410]' },
  confirmed: { label: 'Tasdiqlangan', tone: 'bg-brand-soft text-brand' },
  delivering: { label: 'Yoʻlda', tone: 'bg-brand text-white' },
  delivered: { label: 'Yetkazilgan', tone: 'bg-ok-soft text-ok' },
  cancelled: { label: 'Bekor qilingan', tone: 'bg-danger-soft text-danger' },
}
export const STATUSES = Object.keys(STATUS) as OrderStatus[]

/** 189000 → "189 000 soʻm" */
export const sum = (value: number) => `${formatNumber(value)} soʻm`

export const ROLE: Record<Role, string> = { admin: 'Admin', operator: 'Operator' }
export const PAYMENT = { cash: 'Naqd', card: 'Karta' } as const

export const LINK: Record<LinkType, string> = {
  none: 'Hech qayerga',
  product: 'Mahsulot',
  category: 'Kategoriya',
  brand: 'Brend',
  collection: 'Toʻplam',
}

export const BROADCAST: Record<BroadcastStatus, { label: string; tone: string }> = {
  pending: { label: 'Navbatda', tone: 'bg-gold-soft text-[#7a5410]' },
  sending: { label: 'Yuborilmoqda', tone: 'bg-brand-soft text-brand' },
  done: { label: 'Yuborildi', tone: 'bg-ok-soft text-ok' },
  cancelled: { label: 'Toʻxtatilgan', tone: 'bg-fill text-muted' },
}

/** The admin's reasons when cancelling (the Telegram group offers the same kind of ready answers). */
export const CANCEL_REASONS = ['Mijoz bekor qildi', 'Mijoz telefonni koʻtarmadi', 'Mahsulot qolmadi', 'Manzil Surxondaryodan tashqarida', 'Takroriy buyurtma']
