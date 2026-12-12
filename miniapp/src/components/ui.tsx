/* Small building blocks, sized as on mcosmetic.uz: 56 px pill buttons, 24 px cards, 10 px badges. */
import { Check, Clock, LoaderCircle, Minus, Plus, RefreshCw, Sparkles, Star, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router'
import { parseTime } from '@shared/format'
import { money, t } from '../i18n'
import type { Paged } from '../lib/client'

type Kind = 'primary' | 'soft' | 'outline' | 'danger' | 'white'
const KINDS: Record<Kind, string> = {
  primary: 'bg-brand text-white shadow-float active:bg-brand-strong',
  soft: 'bg-fill text-ink',
  outline: 'border border-line text-ink',
  danger: 'bg-danger-soft text-danger',
  white: 'bg-white text-brand',
}
export function Button({ kind = 'primary', size = 'md', loading = false, className = '', children, disabled, ...rest }:
  ButtonHTMLAttributes<HTMLButtonElement> & { kind?: Kind; size?: 'md' | 'lg'; loading?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-6 font-semibold transition select-none active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ${size === 'lg' ? 'h-14 text-lg' : 'h-12 text-sm'} ${KINDS[kind]} ${className}`}
    >
      {loading ? <LoaderCircle className="size-5 animate-spin" /> : children}
    </button>
  )
}

/** A white frosted circle: back, share, like. */
export function RoundButton({ label, size = 'md', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; size?: 'md' | 'lg' }) {
  return (
    <button
      type="button"
      aria-label={label}
      {...rest}
      className={`grid shrink-0 place-items-center rounded-full bg-glass shadow-float backdrop-blur-md transition active:scale-90 ${size === 'lg' ? 'size-14' : 'size-10'} ${className}`}
    />
  )
}

export function Chip({ active = false, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium whitespace-nowrap transition ${active ? 'border-brand bg-brand-soft text-brand' : 'border-line'} ${className}`}
    />
  )
}

export const inputClass =
  'h-12 w-full rounded-full border border-transparent bg-fill px-5 outline-none transition placeholder:text-muted focus:border-ink'
export const areaClass =
  'w-full resize-none rounded-3xl border border-transparent bg-fill px-5 py-3 outline-none transition placeholder:text-muted focus:border-ink'

/** A form row; `as="div"` for content that is not a single field (a map with its own buttons). */
export function Field({ label, hint, error, as: Tag = 'label', children }:
  { label: string; hint?: string; error?: string; as?: 'label' | 'div'; children: ReactNode }) {
  return (
    <Tag className="flex flex-col gap-1.5">
      <span className="px-1 text-sm font-medium">{label}</span>
      {children}
      {error ? <span className="px-1 text-sm text-danger">{error}</span> : hint && <span className="px-1 text-xs text-muted">{hint}</span>}
    </Tag>
  )
}

export function Checkbox({ on, label, onToggle, disabled }: { on: boolean; label: string; onToggle: () => void; disabled?: boolean }) {
  return (
    <button type="button" role="checkbox" aria-checked={on} aria-label={label} disabled={disabled} onClick={onToggle}
      className={`grid size-6 shrink-0 place-items-center rounded-md border-[1.5px] transition ${on ? 'border-brand bg-brand text-white' : 'border-line'}`}>
      {on && <Check className="size-4" strokeWidth={3} />}
    </button>
  )
}

export const Spinner = ({ className = '' }: { className?: string }) => <LoaderCircle className={`size-7 animate-spin text-brand ${className}`} />
export const Skeleton = ({ className = '' }: { className?: string }) => <div className={`animate-pulse rounded-3xl bg-fill ${className}`} />

/** An empty or finished state: a soft glossy circle with an icon, a title, a line and an action. */
export function Empty({ icon: Icon, title, text, children }: { icon: LucideIcon; title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-8 py-12 text-center">
      <span className="relative grid size-36 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff_0%,#fde3ea_45%,#f7c3d1_100%)] shadow-[0_20px_40px_-12px_rgb(232_86_111/0.45)] dark:opacity-90">
        <Icon className="size-14 text-brand-accent" strokeWidth={1.4} />
        <Sparkles className="absolute top-5 right-6 size-5 text-gold" />
      </span>
      <h2 className="mt-6 text-xl">{title}</h2>
      {text && <p className="mt-2 max-w-xs text-xs text-muted">{text}</p>}
      {children && <div className="mt-6 w-full max-w-xs">{children}</div>}
    </div>
  )
}
export const ErrorBlock = ({ onRetry }: { onRetry: () => unknown }) => (
  <Empty icon={RefreshCw} title={t('errorTitle')}>
    <Button className="w-full" onClick={() => onRetry()}>{t('retry')}</Button>
  </Empty>
)

/** −/+ for a quantity: "outline" in the cart, "brand" (with a line under the number) in the product's bar. */
export function Stepper({ value, max, onChange, busy = false, tone = 'outline', caption, className = '' }:
  { value: number; max: number; onChange: (value: number) => void; busy?: boolean; tone?: 'outline' | 'brand'; caption?: string; className?: string }) {
  const brand = tone === 'brand'
  const btn = `grid place-items-center transition disabled:opacity-40 ${brand ? 'size-14' : 'size-9'}`
  return (
    <div className={`flex items-center justify-between ${brand ? 'h-14 rounded-full bg-brand text-white shadow-float' : 'h-10 w-[116px] rounded-xl border border-line'} ${className}`}>
      <button type="button" aria-label="−" disabled={busy || value <= 0} onClick={() => onChange(value - 1)} className={btn}>
        <Minus className={brand ? 'size-6' : 'size-4'} />
      </button>
      <span className="flex flex-col items-center leading-tight">
        <span className={`font-semibold tabular-nums ${brand ? 'text-lg' : 'text-sm'}`}>{value}</span>
        {caption && <span className="text-[11px] opacity-90">{caption}</span>}
      </span>
      <button type="button" aria-label="+" disabled={busy || value >= max} onClick={() => onChange(value + 1)} className={btn}>
        <Plus className={brand ? 'size-6' : 'size-4'} />
      </button>
    </div>
  )
}

/** Five stars for giving a rating. */
export function StarPicker({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} type="button" aria-label={String(n)} aria-pressed={n === value} onClick={() => onChange(n)} className="p-1">
          <Star className={`size-9 ${n <= value ? 'fill-brand text-brand' : 'text-line'}`} strokeWidth={1.5} />
        </button>
      ))}
    </div>
  )
}
/** "☆ 4.5 (12)": an outlined star in the brand colour. */
export const Rating = ({ avg, count }: { avg: number; count: number }) => (
  <span className="inline-flex items-center gap-1 text-xs font-medium text-brand">
    <Star className="size-3.5" strokeWidth={2} />
    {avg.toFixed(1)} ({count})
  </span>
)

/** The price with the old one crossed out under it (cards, cart); `light` over a picture. */
export function Price({ price, old, light = false }: { price: number; old?: number | null; light?: boolean }) {
  return (
    <div className="flex flex-col text-xs leading-[14px]">
      <span className="font-semibold whitespace-nowrap">{money(price)}</span>
      {old ? <span className={`font-medium whitespace-nowrap line-through ${light ? 'text-white/70' : 'text-muted'}`}>{money(old)}</span> : null}
    </div>
  )
}

/** "-14 %" (outlined on cards, solid black on the product page) and "Yangi" in the logo's gold. */
export const Discount = ({ percent, solid = false }: { percent: number; solid?: boolean }) => (
  <span className={`rounded-full px-1.5 py-0.5 text-[10px] leading-3 font-medium ${solid ? 'bg-ink text-bg' : 'border border-brand bg-brand-soft text-brand'}`}>−{percent} %</span>
)
export const NewBadge = () => <span className="rounded-full bg-gold px-1.5 py-0.5 text-[10px] leading-3 font-medium text-[#2a1a10]">{t('badgeNew')}</span>

/** A lazy picture with a quiet placeholder when there is none or it fails to load. */
export function Img({ src, alt, className = '' }: { src: string | null | undefined; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <div className={`grid place-items-center bg-fill text-muted ${className}`}>
        <Sparkles className="size-8 opacity-50" strokeWidth={1.5} />
      </div>
    )
  }
  return <img src={src} alt={alt} loading="lazy" decoding="async" draggable={false} onError={() => setFailed(true)} className={className} />
}

/** Underlined tabs (product page, favourites): 16 px semibold, the chosen one with a brand line. */
export function Tabs<T extends string>({ value, items, onChange }: { value: T; items: [T, string][]; onChange: (value: T) => void }) {
  return (
    <div role="tablist" className="no-scrollbar flex gap-5 overflow-x-auto border-b border-edge px-4">
      {items.map(([key, label]) => (
        <button key={key} type="button" role="tab" aria-selected={key === value} onClick={() => onChange(key)}
          className={`shrink-0 border-b-2 pb-2.5 font-semibold whitespace-nowrap transition ${key === value ? 'border-brand' : 'border-transparent text-muted'}`}>
          {label}
        </button>
      ))}
    </div>
  )
}

export const SeeAll = ({ to, label = t('seeAll') }: { to: string; label?: string }) => (
  <Link to={to} className="inline-flex h-7 shrink-0 items-center rounded-full border border-line px-3 text-xs font-semibold">{label}</Link>
)
export function SectionHead({ title, to, extra }: { title: string; to?: string; extra?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-3 px-4">
      <h2 className="min-w-0 flex-1 truncate text-2xl leading-7 font-semibold tracking-[-0.03em] text-brand">{title}</h2>
      {extra}
      {to && <SeeAll to={to} />}
    </div>
  )
}

/** Time left until a collection ends: "2 kun 03:12:45". Hidden once it is over. */
export function Countdown({ to }: { to: string }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])
  const left = Math.floor(Math.max(0, parseTime(to) - now) / 1000)
  if (!left) return null
  const days = Math.floor(left / 86_400)
  const hms = [Math.floor((left % 86_400) / 3600), Math.floor((left % 3600) / 60), left % 60].map(n => String(n).padStart(2, '0')).join(':')
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand px-3 py-1 text-sm font-bold text-white italic tabular-nums" title={t('endsIn')}>
      <Clock className="size-3.5" />
      {days > 0 && `${t('days', { n: days })} `}
      {hms}
    </span>
  )
}

/** Loads the next page when the user scrolls near the end of a list. */
export function LoadMore({ list }: { list: Pick<Paged<unknown>, 'hasNextPage' | 'isFetchingNextPage' | 'fetchNextPage'> }) {
  const ref = useRef<HTMLDivElement>(null)
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = list
  useEffect(() => {
    const el = ref.current
    if (!el || !hasNextPage || isFetchingNextPage) return
    const io = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) fetchNextPage() }, { rootMargin: '600px' })
    io.observe(el)
    return () => io.disconnect()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])
  if (!hasNextPage) return null
  return <div ref={ref} className="flex justify-center py-6"><Spinner /></div>
}
