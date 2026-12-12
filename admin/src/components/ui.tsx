/* The panel's building blocks: the shop's colours and Montserrat, sized for a desktop (also usable on a phone). */
import { ChevronLeft, ChevronRight, LoaderCircle, Search, X, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { PAGE_SIZE } from '../lib/client'

type Kind = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
const KINDS: Record<Kind, string> = {
  primary: 'bg-brand text-white hover:bg-brand-strong',
  secondary: 'bg-fill hover:bg-line/60',
  outline: 'border border-line hover:bg-fill',
  ghost: 'hover:bg-fill',
  danger: 'bg-danger-soft text-danger hover:bg-danger/15',
}
export function Button({ kind = 'primary', small = false, loading = false, className = '', children, disabled, ...rest }:
  ButtonHTMLAttributes<HTMLButtonElement> & { kind?: Kind; small?: boolean; loading?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled || loading}
      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition disabled:pointer-events-none disabled:opacity-50 ${small ? 'h-8 px-3 text-xs' : 'h-10 px-4 text-sm'} ${KINDS[kind]} ${className}`}
    >
      {loading ? <LoaderCircle className="size-4 animate-spin" /> : children}
    </button>
  )
}

export const inputClass = 'h-10 w-full rounded-xl border border-line bg-elevated px-3 text-sm outline-none transition focus:border-brand'
export const areaClass = 'w-full resize-y rounded-xl border border-line bg-elevated px-3 py-2 text-sm outline-none transition focus:border-brand'

export function Field({ label, hint, error, children, className = '' }: { label: string; hint?: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-sm font-medium">{label}</span>
      {children}
      {error ? <span className="text-xs text-danger">{error}</span> : hint && <span className="text-xs text-muted">{hint}</span>}
    </label>
  )
}

export function Toggle({ label, on, onChange, disabled }: { label?: string; on: boolean; onChange: (on: boolean) => void; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)} className="inline-flex items-center gap-2.5 text-sm disabled:opacity-50">
      <span className={`flex h-6 w-10 items-center rounded-full p-0.5 transition ${on ? 'bg-brand' : 'bg-line'}`}>
        <span className={`size-5 rounded-full bg-white shadow transition ${on ? 'translate-x-4' : ''}`} />
      </span>
      {label}
    </button>
  )
}

/** A search field that reports the text once typing stops (0.4 s), so a list is not asked on every letter. */
export function SearchInput({ value, onChange, placeholder, className = '' }: { value: string; onChange: (value: string) => void; placeholder: string; className?: string }) {
  const [text, setText] = useState(value)
  const report = useRef(onChange)
  useEffect(() => { report.current = onChange })
  useEffect(() => {
    if (text === value) return
    const id = window.setTimeout(() => report.current(text.trim()), 400)
    return () => window.clearTimeout(id)
  }, [text, value])
  return (
    <div className={`relative ${className}`}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
      <input type="search" value={text} onChange={e => setText(e.target.value)} placeholder={placeholder} className={`${inputClass} pl-9`} />
    </div>
  )
}

export const Badge = ({ tone, children }: { tone: string; children: ReactNode }) => (
  <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${tone}`}>{children}</span>
)

export function Card({ title, actions, children, className = '' }: { title?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl border border-edge bg-elevated p-5 ${className}`}>
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="text-lg font-semibold">{title}</h2>}
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  )
}

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold tracking-[-0.02em]">{title}</h1>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  )
}

export const Spinner = ({ className = '' }: { className?: string }) => <LoaderCircle className={`size-6 animate-spin text-brand ${className}`} />
export const Loading = () => <div className="grid place-items-center py-16"><Spinner /></div>

export function Empty({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-14 text-center text-muted">
      <span className="grid size-14 place-items-center rounded-full bg-brand-soft text-brand"><Icon className="size-7" strokeWidth={1.6} /></span>
      <p className="text-sm">{text}</p>
    </div>
  )
}

/* Table cells: one look for every list. */
export const TH = 'px-3 py-2.5 text-left text-xs font-semibold tracking-wide text-muted uppercase whitespace-nowrap'
export const TD = 'px-3 py-3 align-middle'
/** Wide tables scroll sideways on a narrow screen; small ones (2–3 columns, `wide={false}`) just fit. */
export function Table({ head, children, wide = true }: { head: ReactNode[]; children: ReactNode; wide?: boolean }) {
  return (
    <div className="-mx-5 overflow-x-auto">
      <table className={`w-full border-collapse text-sm ${wide ? 'min-w-[640px]' : ''}`}>
        <thead className="border-b border-edge"><tr>{head.map((h, i) => <th key={i} className={TH}>{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-edge [&>tr]:transition [&>tr:hover]:bg-fill/60">{children}</tbody>
      </table>
    </div>
  )
}

/** "1–20 / 134" with previous and next. */
export function Pagination({ page, total, onPage }: { page: number; total: number; onPage: (page: number) => void }) {
  if (total <= PAGE_SIZE) return null
  const from = page * PAGE_SIZE + 1
  const to = Math.min(total, from + PAGE_SIZE - 1)
  return (
    <div className="mt-4 flex items-center justify-end gap-3 text-sm text-muted">
      <span>{from}–{to} / {total}</span>
      <Button kind="outline" small aria-label="Oldingi" disabled={page === 0} onClick={() => onPage(page - 1)}><ChevronLeft className="size-4" /></Button>
      <Button kind="outline" small aria-label="Keyingi" disabled={to >= total} onClick={() => onPage(page + 1)}><ChevronRight className="size-4" /></Button>
    </div>
  )
}

/** A centred dialog; Escape or the backdrop closes it. */
export function Modal({ open, title, onClose, children, footer, wide = false }:
  { open: boolean; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/40 p-4" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div role="dialog" aria-modal="true" aria-label={title} className={`flex max-h-[90dvh] w-full animate-fade flex-col rounded-3xl bg-elevated shadow-float ${wide ? 'max-w-3xl' : 'max-w-lg'}`}>
        <header className="flex items-center gap-3 px-5 pt-5 pb-3">
          <h2 className="flex-1 text-lg font-semibold">{title}</h2>
          <button type="button" aria-label="Yopish" onClick={onClose} className="grid size-9 place-items-center rounded-full border border-line"><X className="size-4" /></button>
        </header>
        <div className="overflow-y-auto px-5 pb-5">{children}</div>
        {footer && <footer className="flex justify-end gap-2 border-t border-edge px-5 py-4">{footer}</footer>}
      </div>
    </div>,
    document.body,
  )
}
