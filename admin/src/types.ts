/* Admin API shapes (/api/v1/admin/*, docs/API.md §3), on top of the shapes both apps share. */
import type { LatLng, LinkType, Media, Named, Order, OrderStatus, ProductCard, ProductDetail } from '@shared/types'

export type Role = 'admin' | 'operator'
export interface Staff { id: number; username: string; full_name: string; role: Role; is_active: boolean; created_at: string }
export interface StaffToken { access_token: string; expires_in: number; staff: Staff }

export interface Dashboard { new_orders: number; confirmed: number; delivering: number; today_orders: number; today_revenue: number }

export interface AdminOrder extends Order {
  user_id: number
  courier_name: string | null
  staff_note: string | null
  /** "user" or the staff member's name */
  cancelled_by: string | null
}
export interface StatusChange {
  status: OrderStatus
  payment_method?: 'cash' | 'card'
  paid_amount?: number
  courier_name?: string | null
  reason?: string
}

export interface Customer {
  id: number
  telegram_id: number
  full_name: string
  username: string | null
  phone: string | null
  phone2: string | null
  location: LatLng | null
  is_registered: boolean
  is_blocked: boolean
  created_at: string
  orders_count: number
  delivered_total: number
}

export interface AdminReview {
  id: number
  rating: number
  text: string | null
  photos: string[]
  author: string
  created_at: string
  product_id: number
  user_id: number
  is_hidden: boolean
}

export interface Category { id: number; parent_id: number | null; name: string; image_id: number | null; image: string | null; sort_order: number; is_active: boolean }
export interface AdminBrand { id: number; name: string; logo_id: number | null; logo: string | null; is_active: boolean }

export interface AdminVariant { id: number; color: string | null; color_hex: string | null; stock: number; sort_order: number; is_active: boolean }
export interface AdminProductRow extends ProductCard { category_id: number; is_active: boolean }
export interface AdminProduct extends Omit<ProductDetail, 'variants'> {
  variants: AdminVariant[]
  category_id: number
  brand_id: number
  is_active: boolean
  created_at: string
  updated_at: string
}
export interface VariantInput { color?: string | null; color_hex?: string | null; stock?: number; is_active?: boolean }
export interface ProductInput {
  name: string
  description: string
  category_id: number
  brand_id: number
  price: number
  old_price: number | null
  is_active: boolean
}
export type { Media }

export interface AdminCollection {
  id: number
  title: string
  image_id: number | null
  image: string | null
  starts_at: string | null
  ends_at: string | null
  show_on_home: boolean
  sort_order: number
  is_active: boolean
  product_ids: number[]
}
export interface AdminBanner {
  id: number
  image_id: number
  image: string | null
  link_type: LinkType
  link_id: number | null
  starts_at: string | null
  ends_at: string | null
  sort_order: number
  is_active: boolean
}

export interface DayStat { day: string; orders: number; delivered: number; revenue: number }
export interface SalesReport {
  date_from: string
  date_to: string
  orders: Record<'total' | OrderStatus, number>
  delivered: number
  revenue: number
  cash: number
  card: number
  average_check: number
  items_sold: number
  days: DayStat[]
}
export interface ProductSales { product_id: number; name: string; quantity: number; revenue: number; orders: number }
export interface StockRow { variant_id: number; product_id: number; name: string; color: string | null; stock: number }
export interface SearchReport { top: { query: string; count: number }[]; not_found: { query: string; count: number }[] }
export interface AuditEntry {
  id: number
  staff: { id: number; username: string; full_name: string } | null
  action: string
  entity: string
  entity_id: number | null
  details: Record<string, unknown>
  created_at: string
}
export interface ImportResult { rows: number; stock_changed: number; price_changed: number; applied: boolean }

export interface BotAdmin { id: number; telegram_id: number; name: string; created_at: string }
export type BroadcastStatus = 'pending' | 'sending' | 'done' | 'cancelled'
export interface Broadcast {
  id: number
  text: string | null
  image: string | null
  from_bot: boolean
  status: BroadcastStatus
  total: number
  sent: number
  failed: number
  created_at: string
  finished_at: string | null
}
export type { Named }
