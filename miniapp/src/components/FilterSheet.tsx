import { ChevronDown } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { formatNumber } from '@shared/format'
import type { ProductQuery, Sort } from '@shared/types'
import { useFilters } from '../api/catalog'
import { t } from '../i18n'
import { SORTS } from '../lib/params'
import Sheet from './Sheet'
import { Button, Chip } from './ui'

/** "Saralash": round radio marks as on mcosmetic.uz. */
export function SortSheet({ open, value, onPick, onClose }: { open: boolean; value: Sort; onPick: (sort: Sort) => void; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title={t('sortTitle')}>
      {SORTS.map(sort => (
        <button key={sort} type="button" role="radio" aria-checked={sort === value} onClick={() => onPick(sort)} className="flex h-12 w-full items-center gap-3 text-left">
          <span className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${sort === value ? 'border-ink' : 'border-line'}`}>
            {sort === value && <span className="size-2.5 rounded-full bg-ink" />}
          </span>
          {t(`sort_${sort}`)}
        </button>
      ))}
    </Sheet>
  )
}

/** Full-screen filters: price range, brands, "only discounted", "only in stock" — the backend's filters. Price
 *  hints and brands come from GET /products/filters for the same category, collection or search. */
export function FilterSheet({ open, query, onApply, onClose }:
  { open: boolean; query: ProductQuery; onApply: (query: ProductQuery) => void; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title={t('filters')} full>
      {open && <FilterForm query={query} onApply={onApply} />}
    </Sheet>
  )
}

function FilterForm({ query, onApply }: { query: ProductQuery; onApply: (query: ProductQuery) => void }) {
  const [draft, setDraft] = useState(query)
  const scope = { q: query.q, category_id: query.category_id, collection_id: query.collection_id }
  const { data } = useFilters(scope, true)
  const edit = (patch: Partial<ProductQuery>) => setDraft(d => ({ ...d, ...patch }))
  const price = (key: 'price_min' | 'price_max', text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 10)
    edit({ [key]: digits ? Number(digits) : undefined })
  }
  const toggleBrand = (id: number) => {
    const ids = draft.brand_ids ?? []
    const next = ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]
    edit({ brand_ids: next.length ? next : undefined })
  }
  const field = 'h-12 w-full rounded-xl bg-fill px-4 outline-none placeholder:text-muted'
  const hint = (value: number | null | undefined) => (value == null ? '' : formatNumber(value))

  return (
    <div className="flex min-h-full flex-col">
      <Group title={t('price')}>
        <div className="grid grid-cols-2 gap-2">
          <input inputMode="numeric" aria-label={t('priceFrom')} value={draft.price_min !== undefined ? formatNumber(draft.price_min) : ''}
            onChange={e => price('price_min', e.target.value)} placeholder={hint(data?.price_min)} className={field} />
          <input inputMode="numeric" aria-label={t('priceTo')} value={draft.price_max !== undefined ? formatNumber(draft.price_max) : ''}
            onChange={e => price('price_max', e.target.value)} placeholder={hint(data?.price_max)} className={field} />
        </div>
      </Group>
      {!!data?.brands.length && (
        <Group title={t('brands')} closed={!draft.brand_ids?.length}>
          <div className="flex flex-wrap gap-2">
            {data.brands.map(b => <Chip key={b.id} active={!!draft.brand_ids?.includes(b.id)} onClick={() => toggleBrand(b.id)}>{b.name}</Chip>)}
          </div>
        </Group>
      )}
      <Switch label={t('onlyDiscount')} on={!!draft.discount_min} onChange={on => edit({ discount_min: on ? 1 : undefined })} />
      <Switch label={t('onlyInStock')} on={!!draft.in_stock} onChange={on => edit({ in_stock: on ? true : undefined })} />

      <div className="sticky bottom-0 mt-auto -mb-6 grid grid-cols-2 gap-2 bg-elevated pt-4 pb-safe">
        <Button kind="soft" size="lg" className="mb-4 px-2" onClick={() => onApply({ ...scope, sort: query.sort })}>{t('clear')}</Button>
        <Button size="lg" className="mb-4 px-2" onClick={() => onApply(draft)}>{t('show')}</Button>
      </div>
    </div>
  )
}

/** An open/close group with mcosmetic's round chevron. */
function Group({ title, closed = false, children }: { title: string; closed?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(!closed)
  return (
    <section className="py-3">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between py-1 text-left font-medium">
        {title}
        <span className="grid size-7 place-items-center rounded-full border border-line">
          <ChevronDown className={`size-4 transition ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>
      {open && <div className="pt-3">{children}</div>}
    </section>
  )
}

function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex h-12 items-center justify-between text-left font-medium">
      {label}
      <span className={`flex h-7 w-12 items-center rounded-full p-0.5 transition ${on ? 'bg-brand' : 'bg-line'}`}>
        <span className={`size-6 rounded-full bg-white shadow transition ${on ? 'translate-x-5' : ''}`} />
      </span>
    </button>
  )
}
