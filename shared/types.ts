/* What the backend sends and takes (https://api.cosmetics.memortech.uz/openapi.json, docs/API.md).
   Money is a number of so'm; times are ISO 8601 in UTC. */

export interface Page<T> { items: T[]; total: number }
export interface LatLng { latitude: number; longitude: number }

export interface Me {
  id: number
  full_name: string
  username: string | null
  phone: string | null
  phone2: string | null
  location: LatLng | null
  /** a new address sent through the bot for the next order only (null once an order used it) */
  delivery_location: (LatLng & { sent_at: string }) | null
  photo_url: string | null
  is_registered: boolean
}
export interface MePatch { full_name?: string; phone2?: string; location?: LatLng }

export interface Named { id: number; name: string }
export interface Brand extends Named { logo: string | null }
export interface CategoryNode extends Named { image: string | null; children: CategoryNode[] }

export interface ProductCard {
  id: number
  name: string
  brand: Named
  /** the small (300 px) picture */
  image: string | null
  price: number
  old_price: number | null
  discount_percent: number
  in_stock: boolean
  variants_count: number
  rating_avg: number
  rating_count: number
  is_new: boolean
  is_liked: boolean
}
export interface Variant { id: number; color: string | null; color_hex: string | null; stock: number }
export interface Media {
  id: number
  type: 'image' | 'video'
  status: string
  /** null — shown for every colour, otherwise only for that variant */
  variant_id: number | null
  urls: { s: string; m: string; l: string } | null
  hls_url: string | null
  poster_url: string | null
  duration_sec: number | null
}
export interface ProductDetail extends ProductCard {
  description: string
  category_path: Named[]
  variants: Variant[]
  media: Media[]
}
export interface Review {
  id: number
  rating: number
  text: string | null
  photos: string[]
  author: string
  created_at: string
  is_mine: boolean
}

export type LinkType = 'collection' | 'category' | 'product' | 'brand' | 'none'
export interface Banner { id: number; link_type: LinkType; link_id: number | null; image: string | null }
export interface Collection { id: number; title: string; image: string | null; ends_at: string | null }
export interface Home { banners: Banner[]; collections: (Collection & { products: ProductCard[] })[] }
export interface Filters { price_min: number | null; price_max: number | null; brands: Named[] }

export type Sort = 'top' | 'new' | 'price_asc' | 'price_desc' | 'discount' | 'rating' | 'name_asc' | 'name_desc'
/** GET /products filters; a type (not an interface) so it fits shared/api.ts Query as it is */
export type ProductQuery = {
  q?: string
  category_id?: number
  collection_id?: number
  brand_ids?: number[]
  price_min?: number
  price_max?: number
  discount_min?: number
  in_stock?: true
  sort?: Sort
}

export interface CartLine {
  variant_id: number
  product_id: number
  name: string
  color: string | null
  image: string | null
  price: number
  old_price: number | null
  quantity: number
  available_qty: number
  is_selected: boolean
  line_total: number
}
export interface Cart {
  items: CartLine[]
  summary: { selected_qty: number; items_total: number; discount: number; total: number }
}

export type OrderStatus = 'new' | 'confirmed' | 'delivering' | 'delivered' | 'cancelled'
export interface OrderItem {
  product_id: number
  variant_id: number
  product_name: string
  color: string | null
  price: number
  old_price: number | null
  quantity: number
  image: string | null
}
export interface Order {
  id: number
  status: OrderStatus
  items: OrderItem[]
  items_total: number
  discount: number
  total: number
  full_name: string
  phone: string
  phone2: string | null
  location: LatLng | null
  comment: string | null
  payment_method: 'cash' | 'card' | null
  paid_amount: number | null
  cancel_reason: string | null
  created_at: string
  confirmed_at: string | null
  delivering_at: string | null
  delivered_at: string | null
  cancelled_at: string | null
}
export interface OrderShort { id: number; status: OrderStatus; total: number; items_count: number; created_at: string }
